from app.rag.pipeline import RAGPipeline


_rag_pipeline = None


def get_rag_pipeline() -> RAGPipeline:
    """
    Return a shared RAG pipeline instance.
    """

    global _rag_pipeline

    if _rag_pipeline is None:
        _rag_pipeline = RAGPipeline()

    return _rag_pipeline
