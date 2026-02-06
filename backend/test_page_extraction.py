#!/usr/bin/env python3
"""
Test script to verify page number extraction through the pipeline
"""
import sys
from pathlib import Path

# Add app to path
sys.path.insert(0, str(Path(__file__).parent))

from app.loaders.pdf_loader import load_pdf_pages
from app.langchain_rag import chunk_pages

# Create a mock PDF test by checking what the loader returns
# For now, let's just test with a simple document

# Test 1: Check what load_pdf_pages returns
print("=" * 60)
print("TEST: Page extraction and chunking pipeline")
print("=" * 60)

# Create a test by checking if there are any PDFs
upload_dir = Path(__file__).parent / "uploads"
if upload_dir.exists():
    pdfs = list(upload_dir.glob("*.pdf"))
    if pdfs:
        test_pdf = pdfs[0]
        print(f"\nFound PDF: {test_pdf.name}")
        
        # Load pages
        pages = load_pdf_pages(str(test_pdf), file_name="TestDoc.pdf")
        print(f"\n1. load_pdf_pages() returned {len(pages)} pages")
        
        for i, page in enumerate(pages[:3]):  # Show first 3
            print(f"   Page {i}:")
            print(f"     - page_content length: {len(page.page_content)}")
            print(f"     - metadata: {page.metadata}")
        
        # Chunk pages
        if len(pages) > 0:
            chunks = chunk_pages(pages, chunk_size=900, overlap=150)
            print(f"\n2. chunk_pages() returned {len(chunks)} chunks")
            
            for i, chunk in enumerate(chunks[:5]):  # Show first 5
                print(f"   Chunk {i}:")
                print(f"     - content length: {len(chunk.page_content)}")
                print(f"     - metadata: {chunk.metadata}")
                print(f"     - page type: {type(chunk.metadata.get('page'))}")
    else:
        print("No PDFs found in uploads directory")
else:
    print("uploads directory not found")

print("\n" + "=" * 60)
