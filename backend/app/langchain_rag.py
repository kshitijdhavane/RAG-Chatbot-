# backend/app/langchain_rag.py
from __future__ import annotations

from typing import Dict, List

from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_community.vectorstores import Chroma
from langchain_text_splitters import RecursiveCharacterTextSplitter

from langchain_core.documents import Document
from langchain_core.prompts import ChatPromptTemplate

from langchain.chains import create_retrieval_chain
from langchain.chains.combine_documents import create_stuff_documents_chain

from .settings import (
    CHROMA_DIR,
    COLLECTION_NAME,
    TOP_K,
    FALLBACK_MESSAGE,
    OPENAI_API_KEY,
    OPENAI_EMBED_MODEL,
    OPENAI_CHAT_MODEL,
)


# Vector DB (persistent)
def _vectordb() -> Chroma:
    embeddings = OpenAIEmbeddings(
        model=OPENAI_EMBED_MODEL,
        api_key=OPENAI_API_KEY,
    )
    return Chroma(
        collection_name=COLLECTION_NAME,
        embedding_function=embeddings,
        persist_directory=str(CHROMA_DIR),
    )


# Chunking (metadata-safe)
def chunk_pages(
    pages: List[Document],
    chunk_size: int = 900,
    overlap: int = 150,
) -> List[Document]:
    normalized_pages: List[Document] = []

    # Normalize metadata BEFORE splitting
    for d in pages:
        meta = dict(d.metadata or {})

        file_name = meta.get("file_name") or meta.get("filename") or meta.get("source") or "HR Policy"

        # Extract and validate page number
        page = meta.get("page")
        
        # Handle string conversion
        if isinstance(page, str):
            try:
                page = int(page)
            except (ValueError, TypeError):
                page = None
        
        # Fallback if still None or invalid
        if page is None or not isinstance(page, int):
            page = meta.get("page_number")
            if isinstance(page, str):
                try:
                    page = int(page)
                except (ValueError, TypeError):
                    page = 1
            elif not isinstance(page, int):
                page = 1
        
        # Ensure page is positive
        if page <= 0:
            page = 1

        meta["file_name"] = file_name
        meta["page"] = page

        normalized_pages.append(Document(page_content=d.page_content, metadata=meta))

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=overlap,
        separators=["\n\n", "\n", " ", ""],
    )

    chunks = splitter.split_documents(normalized_pages)

    # IMPORTANT: Enforce metadata on EVERY chunk - preserve original page number
    for c in chunks:
        # Keep the page number from the source document
        c.metadata["file_name"] = c.metadata.get("file_name", "HR Policy")
        c.metadata["page"] = c.metadata.get("page", 1)
        c.metadata["file_type"] = c.metadata.get("file_type", "pdf")
        
        # Ensure page is always an integer
        page = c.metadata.get("page")
        if not isinstance(page, int):
            try:
                c.metadata["page"] = int(page) if page else 1
            except (ValueError, TypeError):
                c.metadata["page"] = 1

    return chunks


# Vector upsert
# def upsert_chunks(
#     file_name: str,
#     file_type: str,
#     chunks: List[Document],
# ) -> int:
#     db = _vectordb()
#     db.add_documents(chunks)
#     db.persist()
#     return len(chunks)


def upsert_chunks(
    file_name: str,
    file_type: str,
    chunks: List[Document],
) -> int:
    """
    Overwrite behavior per file_name:
    - Deletes existing vectors for this file_name
    - Re-inserts with stable ids
    - Guarantees metadata is present on every chunk
    """
    db = _vectordb()

    # 1) Ensure every chunk has correct metadata (never missing)
    fixed_chunks: List[Document] = []
    for c in chunks:
        meta = dict(c.metadata or {})
        meta["file_name"] = meta.get("file_name") or file_name
        meta["file_type"] = meta.get("file_type") or file_type

        page = meta.get("page", 1)
        
        # Handle string conversion
        if isinstance(page, str):
            try:
                page = int(page)
            except (ValueError, TypeError):
                page = 1
        elif not isinstance(page, int):
            page = 1
        
        # Ensure page is positive
        if page <= 0:
            page = 1
            
        meta["page"] = page

        fixed_chunks.append(Document(page_content=c.page_content, metadata=meta))

    # 2) Delete old vectors for this file (so retrieval doesn't pick stale chunks)
    try:
        # Works with LangChain Chroma wrapper (internal collection)
        db._collection.delete(where={"file_name": file_name})
        db.persist()
    except Exception:
        # If delete isn't supported in some environments, ignore safely
        pass

    # 3) Use stable IDs so duplicates never happen
    ids = []
    for idx, c in enumerate(fixed_chunks):
        p = c.metadata.get("page", 1)
        chunk_id = f"{file_name}::p{p}::c{idx}"
        ids.append(chunk_id)
        if idx < 3:  # Log first 3 chunks
            print(f"DEBUG [upsert]: chunk {idx} - page={p} (type={type(p).__name__}) - id={chunk_id}")

    # 4) Insert
    db.add_documents(fixed_chunks, ids=ids)
    db.persist()

    return len(fixed_chunks)

# Strict HR Policy QA (MODERN RAG)
def answer_hr_policy(question: str) -> Dict:
    db = _vectordb()
    retriever = db.as_retriever(search_kwargs={"k": TOP_K})

    llm = ChatOpenAI(
        model=OPENAI_CHAT_MODEL,
        api_key=OPENAI_API_KEY,
        temperature=0.0,
    )

    prompt = ChatPromptTemplate.from_template(
        """
You are an HR policy assistant.
You MUST answer using ONLY the provided CONTEXT from HR policy documents.
If the answer is not clearly present, reply exactly:
"{fallback}"

<context>
{context}
</context>

Question:
{input}
""".strip()
    ).partial(fallback=FALLBACK_MESSAGE)

    document_chain = create_stuff_documents_chain(llm=llm, prompt=prompt)

    rag_chain = create_retrieval_chain(
        retriever=retriever,
        combine_docs_chain=document_chain,
    )

    result = rag_chain.invoke({"input": question})

    answer = (result.get("answer") or "").strip()
    if not answer:
        answer = FALLBACK_MESSAGE

    # ---- FIXED: robust source extraction (full metadata) ----
    docs: List[Document] = result.get("context", []) or []

    sources: List[Dict] = []
    seen = set()

    for d in docs:
        meta = d.metadata or {}

        file_name = meta.get("file_name") or "HR Policy"

        # Robustly extract page number
        page = meta.get("page")
        print(f"DEBUG: Retrieved doc - file_name={file_name}, raw page={page} (type={type(page).__name__})")
        
        if isinstance(page, str):
            try:
                page = int(page)
            except (ValueError, TypeError):
                page = 1
        elif not isinstance(page, int):
            page = 1
        
        # Ensure page is positive
        if page <= 0:
            page = 1
        
        print(f"DEBUG: After conversion - page={page} (type={type(page).__name__})")

        key = (file_name, page)
        if key in seen:
            continue
        seen.add(key)

        sources.append({
            "text": d.page_content[:200],  # First 200 chars of content
            "meta": {
                "file_name": file_name,
                "file_type": meta.get("file_type", "pdf"),
                "page": int(page),  # Ensure it's an integer
                "reference": f"{file_name} (p.{int(page)})",
                "chunk_id": meta.get("chunk_id", ""),
            },
            "distance": 0.0,  # Placeholder since retriever doesn't return scores
        })

    # Stable ordering + cap
    sources.sort(key=lambda x: (x["meta"]["file_name"], x["meta"]["page"]))
    print(f"DEBUG: Final sources before limiting: {sources}")
    sources = sources[:1]
    print(f"DEBUG: Final sources after limiting to 1: {sources}")

    return {"answer": answer, "sources": sources}

