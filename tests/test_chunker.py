from app.rag.chunker import chunk_text


def test_chunk_text_returns_chunks():
    text = "CareerPilot AI " * 1000

    chunks = chunk_text(text)

    assert isinstance(chunks, list)
    assert len(chunks) > 0
    assert all(isinstance(chunk, str) for chunk in chunks)
