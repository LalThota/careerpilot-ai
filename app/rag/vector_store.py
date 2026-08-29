import chromadb


class VectorStore:
    """
    ChromaDB vector store for CareerPilot AI.
    """

    def __init__(
        self,
        persist_directory: str = "data/chroma",
    ):
        self.client = chromadb.PersistentClient(
            path=persist_directory
        )

        self.collection = self.client.get_or_create_collection(
            name="careerpilot_documents"
        )

    def add_documents(
        self,
        chunks: list[str],
        embeddings: list[list[float]],
        source: str = "unknown",
        document_id: str = "unknown",
    ) -> None:
        """
        Store document chunks, embeddings, and metadata.
        """

        ids = [
            f"{document_id}_{i}"
            for i in range(len(chunks))
        ]

        metadatas = [
            {
                "source": source,
                "document_id": document_id,
                "chunk_id": i,
            }
            for i in range(len(chunks))
        ]

        self.collection.upsert(
            ids=ids,
            documents=chunks,
            embeddings=embeddings,
            metadatas=metadatas,
        )

    def search(
        self,
        query_embedding: list[float],
        document_id: str,
        top_k: int = 5,
    ):
        """
        Retrieve chunks only from the selected document.
        """

        return self.collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k,
            where={
                "document_id": document_id
            },
        )
