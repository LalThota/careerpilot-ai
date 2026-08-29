from app.rag.pipeline import RAGPipeline


pipeline = RAGPipeline()


# Ingest document
chunks_count = pipeline.ingest_document(
    file_path="data/test.pdf",
    source="AI_ML_Intern_Assessment_Round_1.pdf",
    document_id="assessment_rag_test",
)

print(f"Document ingested: {chunks_count} chunks")


# Ask a question
question = "What are the Dockerization requirements in the assessment?"

result = pipeline.ask(
    question=question,
    top_k=5,
)


print("\n========== ANSWER ==========\n")
print(result["answer"])


print("\n========== SOURCES ==========\n")

for source in result["sources"]:
    print(source)
