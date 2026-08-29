import pytest

from app.rag.pipeline import RAGPipeline


def test_pipeline_requires_document_id():
    pipeline = RAGPipeline()

    with pytest.raises(ValueError, match="Document ID"):
        pipeline.retrieve(
            query="test question",
            document_id="",
            top_k=3,
        )


def test_pipeline_requires_query():
    pipeline = RAGPipeline()

    with pytest.raises(ValueError, match="Query cannot be empty"):
        pipeline.retrieve(
            query="",
            document_id="test-document",
            top_k=3,
        )
