from pathlib import Path

from pypdf import PdfWriter

from app.rag.loader import load_pdf


def create_test_pdf(path: Path) -> None:
    writer = PdfWriter()
    writer.add_blank_page(width=612, height=792)

    with path.open("wb") as file:
        writer.write(file)


def test_load_pdf(tmp_path):
    pdf_path = tmp_path / "test.pdf"
    create_test_pdf(pdf_path)

    text = load_pdf(str(pdf_path))

    assert isinstance(text, str)
