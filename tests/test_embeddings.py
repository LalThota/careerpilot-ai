from app.rag.embeddings import EmbeddingService


def test_embeddings():
    service = EmbeddingService()

    chunks = [
        "Python is a programming language.",
        "FastAPI is a Python web framework.",
    ]

    embeddings = service.embed_documents(chunks)

    assert len(embeddings) == len(chunks)
    assert len(embeddings[0]) > 0
