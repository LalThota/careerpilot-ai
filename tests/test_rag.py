import pytest

from app.rag.pipeline import RAGPipeline


def test_rag_requires_document_id():
    pipeline = RAGPipeline()

    with pytest.raises(ValueError, match="Document ID"):
        pipeline.ask(
            question="What is this document about?",
            document_id="",
            top_k=5,
        )
