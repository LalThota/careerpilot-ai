from app.rag.pipeline import RAGPipeline


pipeline = RAGPipeline()

# Ingest the assessment PDF
chunks_count = pipeline.ingest_document(
    file_path="data/test.pdf",
    source="AI_ML_Intern_Assessment_Round_1.pdf",
    document_id="assessment_test",
)

print("Document ingested successfully!")
print(f"Chunks stored: {chunks_count}")


# Test retrieval
query = "What does the assessment require for Dockerization?"

results = pipeline.retrieve(
    query=query,
    top_k=3,
)

print("\n--- Retrieved Context ---")

for i, document in enumerate(
    results["documents"][0],
    start=1
):
    print(f"\nResult {i}:")
    print(document[:600])
