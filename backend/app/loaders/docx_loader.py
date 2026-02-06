# backend/app/loaders/docx_loader.py
from typing import List
from langchain_core.documents import Document


def load_docx_pages(docx_path: str, file_name: str) -> List[Document]:
    """
    DOCX doesn't have stable "page" numbers.
    We treat the entire document as page 1.
    """
    from docx import Document as DocxDocument  # python-docx

    doc = DocxDocument(docx_path)
    parts = []
    for p in doc.paragraphs:
        t = (p.text or "").strip()
        if t:
            parts.append(t)

    full_text = "\n".join(parts).strip()

    return [
        Document(
            page_content=full_text,
            metadata={
                "file_name": file_name,
                "file_type": "docx",
                "page": 1,
                "reference": f"{file_name} (page 1)",
            },
        )
    ]
