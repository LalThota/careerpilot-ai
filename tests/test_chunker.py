from app.rag.loader import load_pdf
from app.rag.chunker import chunk_text


pdf_path = "data/test.pdf"

text = load_pdf(pdf_path)

chunks = chunk_text(text)

print(f"Total characters: {len(text)}")
print(f"Total chunks: {len(chunks)}")

for i, chunk in enumerate(chunks[:3], start=1):
    print(f"\n--- Chunk {i} ---")
    print(chunk)
