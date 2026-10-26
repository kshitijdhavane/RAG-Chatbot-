# HR Policy Chatbot | RAG-Based AI Assistant

An intelligent HR Policy Chatbot built using **Retrieval-Augmented Generation (RAG)** to help users query HR policy documents and retrieve relevant information through natural-language questions.

The project explores how Large Language Models (LLMs), document retrieval, vector databases, and web technologies can be combined to build a practical document-based AI assistant.

## Overview

HR policies are often distributed across lengthy documents, making specific information difficult to locate. This project addresses that challenge by allowing users to upload HR policy documents and ask questions in a conversational interface.

The system processes the uploaded documents, indexes their content, retrieves relevant passages for a query, and uses the retrieved context to generate a response. Source metadata can be used to identify the relevant document and page.

## Key Features

- **Document Upload:** Upload HR policy PDFs for processing.
- **Document Processing:** Extract text and divide documents into manageable chunks.
- **Retrieval-Augmented Generation:** Retrieve relevant document content to provide context for answers.
- **Vector Search:** Use embeddings and vector storage to support semantic retrieval.
- **Source References:** Display document filenames and page numbers to help users trace answers to their sources.
- **REST API:** Connect the frontend and backend through FastAPI endpoints.
- **Conversational Interface:** Ask questions through a chat-based UI.
- **Chat Management:** Support conversational history and chat controls.

## Technology Stack

| Component | Technologies |
|---|---|
| Programming Language | Python |
| RAG Framework | LangChain |
| LLM Integration | OpenAI API / LangChain integrations |
| Vector Database | ChromaDB |
| Text Processing | PyMuPDF, pypdf |
| Retrieval Experiments | TF-IDF, cosine similarity |
| Backend | FastAPI |
| Frontend | React, TypeScript, Vite, Material UI |
| Data Processing | LangChain document loaders and text splitters |

## System Architecture

1. **Document Ingestion:** Accept uploaded HR policy PDFs and extract their text.
2. **Text Chunking:** Split the extracted content into smaller segments using a text-splitting strategy.
3. **Embedding Generation:** Convert text chunks into numerical representations for retrieval.
4. **Indexing and Storage:** Store the embeddings and associated document metadata in ChromaDB.
5. **Query Processing:** Receive a user's question through the backend API.
6. **Context Retrieval:** Retrieve relevant document chunks for the question.
7. **Answer Generation:** Supply the retrieved context to an LLM to generate a response.
8. **Source Attribution:** Use the retrieved document metadata to identify supporting sources.
9. **Frontend Integration:** Display responses and source references through the web interface.

## What I Learned

### 1. Retrieval-Augmented Generation (RAG)
- Understood the end-to-end architecture of a RAG application.
- Learned how retrieval supplies external knowledge to an LLM.
- Understood the importance of grounding answers in retrieved document content.

### 2. Document Processing and Chunking
- Extracted text from PDF documents using Python libraries.
- Learned how chunk size and overlap influence context preservation and retrieval.
- Worked with document metadata, including filenames and page numbers.

### 3. Embeddings and Vector Databases
- Learned how embeddings represent text numerically.
- Explored semantic search and vector similarity.
- Used ChromaDB as the vector storage and retrieval component.

### 4. LangChain and LLM Integration
- Worked with LangChain components for document loading, splitting, embeddings, and retrieval.
- Learned how individual components work together in a RAG pipeline.
- Explored the integration of retrieved context with an LLM.

### 5. API Development and Full-Stack Integration
- Developed backend endpoints using FastAPI.
- Worked with file uploads, JSON requests, and frontend-backend communication.
- Gained practical experience integrating a React and TypeScript interface with a Python backend.

### 6. Retrieval Quality and Source Attribution
- Explored TF-IDF and cosine similarity for ranking text relevance.
- Learned why retrieval quality directly affects answer quality.
- Understood the value of source references for traceability and verification.

### 7. Application Development and Debugging
- Gained experience resolving Python dependency and environment issues.
- Learned to integrate multiple libraries into one application.
- Developed a better understanding of the challenges involved in moving from an AI prototype to a usable web application.

## Future Improvements

- Experiment with different embedding models and chunking strategies.
- Improve retrieval using hybrid search and reranking.
- Evaluate retrieval relevance and answer faithfulness using a structured test dataset.
- Add authentication and access control for sensitive HR documents.
- Improve error handling, logging, and deployment.
- Explore advanced RAG techniques and agent-based workflows.

## Project Purpose

This project provided practical experience in **Generative AI, RAG architecture, document retrieval, API development, and full-stack integration**. It serves as a foundation for building enterprise knowledge assistants and other document-grounded AI applications.

---

**Core Areas:** Generative AI · Retrieval-Augmented Generation · LangChain · ChromaDB · FastAPI · React · Python
