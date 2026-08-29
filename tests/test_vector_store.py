from app.rag.loader import load_pdf
from app.rag.chunker import chunk_text
from app.rag.embeddings import EmbeddingService
from app.rag.vector_store import VectorStore


# Load document
text = load_pdf("data/test.pdf")

# Create chunks
chunks = chunk_text(text)

print(f"Chunks created: {len(chunks)}")


# Generate embeddings
embedding_service = EmbeddingService()

embeddings = embedding_service.embed_documents(chunks)

print(f"Embeddings created: {len(embeddings)}")


# Store in ChromaDB
vector_store = VectorStore()

vector_store.add_documents(
    chunks=chunks,
    embeddings=embeddings,
    source="AI_ML_Intern_Assessment_Round_1.pdf"
)

print("Documents stored successfully!")


# Test retrieval
query = "What are the requirements for the AI chatbot?"

query_embedding = embedding_service.embed_query(query)

results = vector_store.search(
    query_embedding=query_embedding,
    top_k=3
)


print("\n--- Retrieved Results ---")

documents = results["documents"][0]
metadatas = results["metadatas"][0]

for i, (document, metadata) in enumerate(
    zip(documents, metadatas),
    start=1
):
    print(f"\nResult {i}")
    print(f"Source: {metadata['source']}")
    print(f"Chunk ID: {metadata['chunk_id']}")
    print(f"Text: {document[:500]}")
