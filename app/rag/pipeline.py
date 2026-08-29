from app.rag.loader import load_pdf
from app.rag.chunker import chunk_text
from app.rag.embeddings import EmbeddingService
from app.rag.vector_store import VectorStore
from app.services.llm_service import LLMService


class RAGPipeline:
    """
    Complete Retrieval-Augmented Generation pipeline.
    """

    def __init__(self):
        self.embedding_service = EmbeddingService()
        self.vector_store = VectorStore()
        self.llm_service = LLMService()

    def ingest_document(
        self,
        file_path: str,
        source: str,
        document_id: str,
    ) -> int:
        """
        Load, process, embed, and store a document.
        """

        text = load_pdf(file_path)

        chunks = chunk_text(text)

        if not chunks:
            raise ValueError(
                "No text could be extracted from the document."
            )

        embeddings = self.embedding_service.embed_documents(
            chunks
        )

        self.vector_store.add_documents(
            chunks=chunks,
            embeddings=embeddings,
            source=source,
            document_id=document_id,
        )

        return len(chunks)

    def retrieve(
        self,
        query: str,
        document_id: str,
        top_k: int = 5,
    ):
        """
        Retrieve relevant chunks from the selected document.
        """

        if not query or not query.strip():
            raise ValueError("Query cannot be empty.")

        if not document_id or not document_id.strip():
            raise ValueError("Document ID cannot be empty.")

        query_embedding = (
            self.embedding_service.embed_query(
                query.strip()
            )
        )

        return self.vector_store.search(
            query_embedding=query_embedding,
            document_id=document_id.strip(),
            top_k=top_k,
        )

    def ask(
        self,
        question: str,
        document_id: str,
        top_k: int = 5,
    ) -> dict:
        """
        Retrieve relevant context from the selected document
        and generate a grounded answer.
        """

        results = self.retrieve(
            query=question,
            document_id=document_id,
            top_k=top_k,
        )

        documents = results["documents"][0]
        metadatas = results["metadatas"][0]

        if not documents:
            raise ValueError(
                "No relevant information was found in the selected document."
            )

        context_parts = []

        for document in documents:
            context_parts.append(document)

        context = "\n\n".join(context_parts)

        answer = self.llm_service.generate(
            question=question,
            context=context,
        )

        return {
            "answer": answer,
            "sources": metadatas,
        }
