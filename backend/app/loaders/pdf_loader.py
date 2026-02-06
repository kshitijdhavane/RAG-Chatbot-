# backend/app/loaders/pdf_loader.py
from typing import List
from pypdf import PdfReader
from langchain_core.documents import Document


def load_pdf_pages(pdf_path: str, file_name: str) -> List[Document]:
    """
    Returns a list of LangChain Documents, one per page.
    Each Document has page_content + metadata (file_name, page, reference).
    """
    reader = PdfReader(pdf_path)

    pages: List[Document] = []
    for i, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ""
        pages.append(
            Document(
                page_content=text,
                metadata={
                    "file_name": file_name,
                    "file_type": "pdf",
                    "page": i,
                    "reference": f"{file_name} (page {i})",
                },
            )
        )
    return pages
