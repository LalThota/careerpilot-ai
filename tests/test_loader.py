from app.rag.loader import load_pdf


pdf_path = "data/test.pdf"

text = load_pdf(pdf_path)

print("PDF loaded successfully!")
print(f"Characters extracted: {len(text)}")

print("\n--- First 1000 characters ---\n")
print(text[:1000])
