from app.rag.loader import load_pdf
from app.rag.chunker import chunk_text
from app.rag.embeddings import EmbeddingService


text = load_pdf("data/test.pdf")
chunks = chunk_text(text)

print(f"Total chunks: {len(chunks)}")

embedding_service = EmbeddingService()

embeddings = embedding_service.embed_documents(chunks)

print(f"Number of embeddings: {len(embeddings)}")
print(f"Embedding dimensions: {len(embeddings[0])}")
