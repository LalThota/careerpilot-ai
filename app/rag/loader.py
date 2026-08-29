from pathlib import Path
import re

from pypdf import PdfReader


def clean_text(text: str) -> str:
    """
    Clean text extracted from a PDF.
    """

    # Replace repeated whitespace/newlines with a single space
    text = re.sub(r"\s+", " ", text)

    return text.strip()


def load_pdf(file_path: str) -> str:
    """
    Extract and clean text from all pages of a PDF.
    """

    path = Path(file_path)

    if not path.exists():
        raise FileNotFoundError(f"File not found: {file_path}")

    if path.suffix.lower() != ".pdf":
        raise ValueError("Only PDF files are supported.")

    reader = PdfReader(str(path))

    pages = []

    for page in reader.pages:
        text = page.extract_text()

        if text:
            pages.append(text)

    raw_text = "\n".join(pages)

    return clean_text(raw_text)
