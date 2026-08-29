# CareerPilot AI

CareerPilot AI is an AI-powered document assistant built using FastAPI, React, Retrieval-Augmented Generation (RAG), ChromaDB, Sentence Transformers, and an LLM API.

The application allows users to upload PDF documents, index their contents, and ask questions based on the uploaded documents.

## Features

- PDF document upload
- PDF text extraction
- Document chunking
- Local sentence-transformer embeddings
- ChromaDB vector storage
- Retrieval-Augmented Generation (RAG)
- LLM-powered answers
- Source and chunk references
- API-key authentication
- Rate limiting
- Security response headers
- CORS configuration
- Input validation
- React-based chat interface
- Dockerized backend
- Dockerized frontend
- Docker Compose support

## Architecture

```text
                    User
                     |
                     v
              React Frontend
                  Nginx
                     |
                     v
              FastAPI Backend
                     |
          +----------+----------+
          |                     |
          v                     v
    Document Upload          Chat Request
          |                     |
          v                     v
      PDF Loader           Query Embedding
          |                     |
          v                     v
       Chunking              ChromaDB
          |                     |
          v                     v
      Embeddings          Relevant Chunks
          |                     |
          v                     v
       ChromaDB                LLM
                                |
                                v
                         Answer + Sources
