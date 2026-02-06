
from typing import List, Optional
from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
import shutil
import traceback
from datetime import datetime

from .settings import UPLOAD_DIR, FRONTEND_ORIGIN
from .loaders.pdf_loader import load_pdf_pages
from .loaders.docx_loader import load_docx_pages
from .langchain_rag import chunk_pages, upsert_chunks, answer_hr_policy


# FastAPI app

app = FastAPI(
    title="HR Policy RAG",
    description="ChromaDB + OpenAI Embeddings + FastAPI + React",
)

# Ensure upload directory exists
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


# Global exception handler (prevents 'Failed to fetch')
@app.exception_handler(Exception)
async def all_exception_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={"detail": str(exc), "trace": traceback.format_exc()},
    )


# CORS settings
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        FRONTEND_ORIGIN,
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Models
class QueryRequest(BaseModel):
    question: str


# Health check endpoint
@app.get("/health")
def health():
    return {"status": "ok"}


# Upload endpoint
@app.post("/upload")
async def upload_documents(
    reset: bool = Query(False, description="If true, re-index cleanly (optional feature)"),
    file: Optional[UploadFile] = File(None),          # single file
    files: Optional[List[UploadFile]] = File(None),   # multiple files
):
    

    all_files: List[UploadFile] = []
    if file is not None:
        all_files.append(file)
    if files:
        all_files.extend(files)

    if not all_files:
        raise HTTPException(400, "No files provided. Use form field 'file' or 'files'.")

    results = []

    for f in all_files:
        if not f.filename:
            continue

        original_name = f.filename
        lower = original_name.lower()

        if not (lower.endswith(".pdf") or lower.endswith(".docx")):
            results.append({"file_name": original_name, "status": "skipped", "reason": "Only PDF/DOCX supported"})
            continue

        file_type = "pdf" if lower.endswith(".pdf") else "docx"

        # Save using unique filename to avoid collisions
        ts = datetime.utcnow().strftime("%Y%m%d%H%M%S%f")
        safe_name = f"{ts}_{original_name}"
        path = UPLOAD_DIR / safe_name

        with path.open("wb") as out:
            shutil.copyfileobj(f.file, out)

        # Load pages (Documents)
        if file_type == "pdf":
            pages = load_pdf_pages(str(path), file_name=original_name)  # keep original name for metadata
        else:
            pages = load_docx_pages(str(path), file_name=original_name)

        # Chunk + index
        chunks = chunk_pages(pages, chunk_size=900, overlap=150)

        inserted = upsert_chunks(
            file_name=original_name,   # metadata label
            file_type=file_type,
            chunks=chunks,
        )

        results.append({
            "file_name": original_name,
            "stored_as": safe_name,
            "file_type": file_type,
            "pages": len(pages),
            "chunks_indexed": inserted,
            "status": "ok",
        })

    return {"uploaded": results}


# Query endpoint
@app.post("/query")
def query(req: QueryRequest):
    q = (req.question or "").strip()
    if not q:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
    return answer_hr_policy(q)
