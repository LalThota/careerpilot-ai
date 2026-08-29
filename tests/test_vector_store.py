import uuid

from app.rag.embeddings import EmbeddingService
from app.rag.vector_store import VectorStore


def test_vector_store_filters_by_document():
    service = EmbeddingService()

    document_a = [
        "Candidate A studied Computer Science at University Alpha."
    ]

    document_b = [
        "Candidate B studied Mechanical Engineering at University Beta."
    ]

    embeddings_a = service.embed_documents(document_a)
    embeddings_b = service.embed_documents(document_b)

    store = VectorStore()

    unique_suffix = uuid.uuid4().hex

    document_id_a = f"test_a_{unique_suffix}"
    document_id_b = f"test_b_{unique_suffix}"

    store.add_documents(
        chunks=document_a,
        embeddings=embeddings_a,
        source="candidate_a.pdf",
        document_id=document_id_a,
    )

    store.add_documents(
        chunks=document_b,
        embeddings=embeddings_b,
        source="candidate_b.pdf",
        document_id=document_id_b,
    )

    query_embedding = service.embed_query(
        "What university did the candidate attend?"
    )

    results_a = store.search(
        query_embedding=query_embedding,
        document_id=document_id_a,
        top_k=5,
    )

    results_b = store.search(
        query_embedding=query_embedding,
        document_id=document_id_b,
        top_k=5,
    )

    assert results_a["metadatas"][0]
    assert results_b["metadatas"][0]

    assert all(
        metadata["document_id"] == document_id_a
        for metadata in results_a["metadatas"][0]
    )

    assert all(
        metadata["document_id"] == document_id_b
        for metadata in results_b["metadatas"][0]
    )
