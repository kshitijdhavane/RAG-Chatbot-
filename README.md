# Document-Constrained Generative AI Chatbot

## Overview
This project implements a Retrieval-Augmented Generation (RAG) chatbot
that answers queries strictly from uploaded HR policy documents.

## Features
- PDF & DOCX document upload
- OpenAI embeddings + ChromaDB
- Strict document-only responses
- Source citation for every answer
- Modern React UI with chat experience

## Tech Stack
Backend: FastAPI, OpenAI, ChromaDB  
Frontend: React, Material UI  

## How It Works
1. Upload HR policy document
2. Text is chunked and embedded
3. Queries retrieve relevant chunks
4. LLM generates answers only from retrieved context
5. If no relevant context → safe fallback message

## Running Locally
...
