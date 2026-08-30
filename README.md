# CareerPilot AI — AI-Powered Document Assistant

> **Upload a document. Ask questions. Get grounded AI answers.**

CareerPilot AI is a full-stack AI-powered document assistant that allows users to upload PDF documents and interact with them using natural-language questions.

The application uses **Retrieval-Augmented Generation (RAG)** to retrieve relevant information from the uploaded document and provide that information to an LLM before generating an answer.

The project contains a **FastAPI backend**, **React + Vite frontend**, **Sentence Transformers embeddings**, **ChromaDB vector storage**, and an **OpenAI-compatible LLM service**.

---

# 📌 Project Overview

CareerPilot AI is designed to make it easier to understand and interact with PDF documents.

Instead of manually reading a large document, a user can:

1. Upload a PDF.
2. Allow the system to process and index the document.
3. Ask questions about the document.
4. Retrieve relevant information from that specific document.
5. Send the retrieved context to the LLM.
6. Receive a grounded AI-generated answer.
7. View source information associated with the retrieved content.

### Example

```text
User uploads:
resume.pdf

User asks:
"What technical skills are mentioned in this resume?"

CareerPilot AI:
Retrieves relevant sections from resume.pdf
        ↓
Provides those sections to the LLM
        ↓
Generates an answer
```

---

# 🎯 Problem Statement

Large PDF documents can contain a significant amount of information.

Finding specific information manually can be time-consuming, especially for:

- Resumes
- CVs
- Job descriptions
- Internship descriptions
- Technical documents
- Project documentation
- Career-related documents
- Other text-based PDF files

CareerPilot AI provides a conversational interface where users can directly ask questions about their uploaded documents.

---

# 💡 Why RAG?

A normal LLM application can work like this:

```text
User Question
      ↓
     LLM
      ↓
   Answer
```

However, the LLM does not automatically know the contents of a private PDF uploaded by the user.

CareerPilot AI therefore uses **Retrieval-Augmented Generation (RAG)**.

The RAG architecture works like this:

```text
                PDF
                 ↓
          Extract Text
                 ↓
             Chunking
                 ↓
            Embeddings
                 ↓
             ChromaDB
                 ↑
                 │
          User Question
                 ↓
            Query Embedding
                 ↓
          Similarity Search
                 ↓
        Relevant Document Chunks
                 ↓
          Context Construction
                 ↓
                LLM
                 ↓
          Grounded Answer
```

The LLM receives relevant information retrieved from the uploaded document instead of being asked to answer without document context.

---

# ✨ Key Features

## 📄 PDF Upload

Users can upload PDF documents through the frontend.

The backend receives the PDF and processes it before making it available for question answering.

---

## 🔍 PDF Text Extraction

The application uses `pypdf` to extract text from PDF documents.

```text
PDF
 ↓
pypdf
 ↓
Extracted Text
```

---

## ✂️ Text Chunking

Large extracted documents are divided into smaller pieces called **chunks**.

```text
Large Document
      ↓
Text
      ↓
Chunks
      ↓
Chunk 1
Chunk 2
Chunk 3
...
```

Chunking makes semantic retrieval more effective because the system can search smaller sections of the document.

The implementation is located in:

```text
app/rag/chunker.py
```

---

## 🧠 Embeddings

CareerPilot AI uses **Sentence Transformers** to convert text into numerical vectors.

The configured embedding model is:

```text
all-MiniLM-L6-v2
```

For example:

```text
"What programming languages are mentioned?"
                ↓
         Embedding Model
                ↓
          Numerical Vector
```

Document chunks are also converted into vectors.

This allows the application to compare the semantic similarity between a question and document content.

---

## 🗃️ Vector Database

CareerPilot AI uses:

```text
ChromaDB
```

to store and retrieve document embeddings.

The vector store is responsible for:

- Storing embeddings
- Storing document chunks
- Storing document metadata
- Performing similarity search
- Filtering results by document

The implementation is located in:

```text
app/rag/vector_store.py
```

---

# 🔐 Document Isolation

One important part of CareerPilot AI is **document-specific retrieval**.

Every uploaded document is associated with a unique:

```text
document_id
```

The document ID is used throughout the upload and chat process.

The architecture is:

```text
PDF
 ↓
Generate document_id
 ↓
Extract text
 ↓
Chunk text
 ↓
Generate embeddings
 ↓
Store chunks + metadata
```

When the user asks a question:

```text
User Question
      +
document_id
      ↓
RAG Pipeline
      ↓
ChromaDB
      ↓
Retrieve chunks belonging
to the selected document
```

This prevents information from one document from being incorrectly retrieved while the user is asking about another document.

---

# 🏗️ System Architecture

```text
                         USER
                           │
                           ▼
                ┌──────────────────┐
                │ React + Vite     │
                │ Frontend         │
                └────────┬─────────┘
                         │
                     HTTP API
                         │
                         ▼
                ┌──────────────────┐
                │ FastAPI Backend  │
                └────────┬─────────┘
                         │
              ┌──────────┼───────────┐
              │          │           │
              ▼          ▼           ▼
          Documents     Chat      Security
              │          │
              ▼          ▼
           PDF/RAG    RAG Pipeline
                         │
              ┌──────────┼──────────┐
              │          │          │
              ▼          ▼          ▼
          Chunking   Embeddings  Vector Store
                                  │
                                  ▼
                               ChromaDB
                                  │
                                  ▼
                          Relevant Chunks
                                  │
                                  ▼
                           LLM Service
                                  │
                                  ▼
                           AI Response
                                  │
                                  ▼
                              Frontend
```

---

# 🔄 Complete RAG Workflow

The complete document-processing pipeline is:

```text
                DOCUMENT UPLOAD
                       │
                       ▼
                  PDF Validation
                       │
                       ▼
                 Text Extraction
                       │
                       ▼
                    Chunking
                       │
                       ▼
                  Embeddings
                       │
                       ▼
                  ChromaDB
                       │
                       ▼
                Document Indexed
```

After indexing, the question-answering pipeline is:

```text
                 USER QUESTION
                       │
                       ▼
                Create Embedding
                       │
                       ▼
              Search ChromaDB
                       │
                       ▼
            Filter by document_id
                       │
                       ▼
              Relevant Chunks
                       │
                       ▼
             Build LLM Context
                       │
                       ▼
                  LLM Service
                       │
                       ▼
                 AI Response
                       │
                       ▼
                   Frontend
```

---

# 🛠️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 19 | User interface |
| Frontend Build Tool | Vite | Development and production builds |
| Backend | FastAPI | REST API |
| Backend Language | Python | Backend implementation |
| PDF Processing | pypdf | PDF text extraction |
| Embeddings | Sentence Transformers | Generate text embeddings |
| Embedding Model | all-MiniLM-L6-v2 | Semantic text representation |
| Vector Database | ChromaDB | Store and retrieve vectors |
| LLM Client | OpenAI Python SDK | Communicate with LLM |
| Rate Limiting | SlowAPI | API request limiting |
| Validation | Pydantic | Request/configuration validation |
| Testing | Pytest | Backend automated tests |
| Containerization | Docker | Application containers |
| Orchestration | Docker Compose | Run frontend and backend together |

---

# 📂 Repository Directory Structure

```text
careerpilot-ai/
│
├── app/
│   ├── __init__.py
│   ├── main.py                         ← FastAPI application entry point
│   │
│   ├── api/
│   │   ├── __init__.py
│   │   ├── chat.py                     ← Chat API endpoints
│   │   └── documents.py                ← PDF/document API endpoints
│   │
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py                   ← Application configuration
│   │   ├── dependencies.py             ← Shared FastAPI dependencies
│   │   ├── rate_limit.py               ← API rate limiting
│   │   ├── security.py                 ← API authentication/security
│   │   └── security_headers.py         ← Security HTTP headers
│   │
│   ├── models/
│   │   ├── __init__.py
│   │   └── chat.py                     ← Chat request/response models
│   │
│   ├── rag/
│   │   ├── __init__.py
│   │   ├── chunker.py                  ← Document text chunking
│   │   ├── embeddings.py               ← Embedding generation
│   │   ├── loader.py                   ← PDF loading/text extraction
│   │   ├── pipeline.py                 ← Main RAG pipeline
│   │   └── vector_store.py             ← ChromaDB operations
│   │
│   ├── services/
│   │   ├── __init__.py
│   │   └── llm_service.py              ← LLM communication
│   │
│   └── utils/
│       └── __init__.py                 ← Utility package
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx                     ← Main React application
│   │   ├── App.css                     ← Application styles
│   │   ├── index.css                   ← Global styles
│   │   └── main.jsx                    ← React entry point
│   │
│   ├── public/
│   │   ├── favicon.svg                 ← Application favicon
│   │   └── icons.svg                   ← Application icons
│   │
│   ├── Dockerfile                      ← Frontend Docker image
│   ├── .dockerignore                   ← Docker build exclusions
│   ├── .env                            ← Frontend environment variables
│   ├── .gitignore                      ← Frontend Git exclusions
│   ├── eslint.config.js                ← ESLint configuration
│   ├── index.html                      ← Vite HTML entry point
│   ├── package.json                    ← Frontend dependencies/scripts
│   ├── package-lock.json               ← Locked npm dependency versions
│   ├── vite.config.js                  ← Vite configuration
│   └── README.md                       ← Frontend documentation
│
├── tests/
│   ├── __init__.py
│   ├── test_chunker.py                 ← Chunking tests
│   ├── test_embeddings.py              ← Embedding tests
│   ├── test_loader.py                  ← PDF loader tests
│   ├── test_pipeline.py                ← RAG pipeline tests
│   ├── test_rag.py                     ← RAG functionality tests
│   └── test_vector_store.py            ← Vector store tests
│
├── data/
│   └── models/                         ← Local model data used by application
│
├── Dockerfile                           ← Backend Docker image
├── docker-compose.yml                   ← Frontend + backend orchestration
├── requirements.txt                     ← Python dependencies
├── .dockerignore                        ← Backend Docker exclusions
├── .gitignore                            ← Git exclusions
└── README.md                             ← Complete project documentation
```

---

# 📄 Important Backend Files

## `app/main.py`

This is the main entry point of the FastAPI backend.

It is responsible for creating/configuring the FastAPI application and registering the application's API routes and middleware.

The backend is started using:

```bash
uvicorn app.main:app --reload
```

---

## `app/api/documents.py`

This module handles document-related API functionality.

Its primary responsibility is handling uploaded PDF documents and passing them through the document-processing pipeline.

The general process is:

```text
Upload PDF
    ↓
Validate
    ↓
Load PDF
    ↓
Extract Text
    ↓
Chunk
    ↓
Generate Embeddings
    ↓
Store in ChromaDB
```

---

## `app/api/chat.py`

This module handles chat/question-answering requests.

The general flow is:

```text
Question
   +
document_id
   ↓
RAG Pipeline
   ↓
Relevant Context
   ↓
LLM
   ↓
Answer
```

---

## `app/core/config.py`

This file contains application configuration.

Environment variables are loaded through the application's configuration system.

Keeping configuration separate from application logic makes it easier to run the same application in:

- Local development
- Docker
- Testing
- Production

---

## `app/core/dependencies.py`

Contains shared FastAPI dependencies used by API routes.

Dependencies allow common functionality to be reused across multiple endpoints.

---

## `app/core/security.py`

Contains security-related functionality such as API authentication.

API credentials should be supplied through environment variables rather than hard-coded into source code.

---

## `app/core/rate_limit.py`

Contains rate-limiting configuration.

Rate limiting helps prevent uncontrolled repeated requests to the API.

The project uses:

```text
SlowAPI
```

---

## `app/core/security_headers.py`

Provides security-related HTTP headers for the backend responses.

---

# 🧠 RAG Files

## `app/rag/loader.py`

Responsible for loading PDF files and extracting their text.

Technology used:

```text
pypdf
```

Basic flow:

```text
PDF
 ↓
PDF Reader
 ↓
Pages
 ↓
Extracted Text
```

---

## `app/rag/chunker.py`

Responsible for dividing extracted document text into smaller chunks.

Example:

```text
Original Document
        ↓
 ┌───────────────┐
 │ Chunk 1       │
 ├───────────────┤
 │ Chunk 2       │
 ├───────────────┤
 │ Chunk 3       │
 ├───────────────┤
 │ Chunk 4       │
 └───────────────┘
```

Smaller chunks make semantic retrieval more targeted.

---

## `app/rag/embeddings.py`

Responsible for generating embeddings.

The project uses Sentence Transformers with:

```text
all-MiniLM-L6-v2
```

The same embedding process is used for document chunks and user questions.

---

## `app/rag/vector_store.py`

Responsible for communication with ChromaDB.

It handles operations such as:

- Creating/accessing the vector collection
- Storing document chunks
- Storing embeddings
- Storing metadata
- Performing similarity searches
- Filtering by document ID

---

## `app/rag/pipeline.py`

This is the main RAG orchestration layer.

It connects the individual RAG components:

```text
Loader
  ↓
Chunker
  ↓
Embeddings
  ↓
Vector Store
  ↓
Retrieval
  ↓
Context
  ↓
LLM
```

The pipeline keeps the different RAG responsibilities organized instead of putting everything into one API file.

---

# 🤖 LLM Service

## `app/services/llm_service.py`

Responsible for communication with the configured LLM.

The RAG pipeline provides relevant document context to this service.

Conceptually:

```text
Retrieved Context
       +
User Question
       ↓
LLM Service
       ↓
Generated Answer
```

The LLM configuration is controlled using environment variables.

---

# 📦 Python Dependencies

The backend dependencies are defined in:

```text
requirements.txt
```

Current dependencies include:

```text
fastapi==0.135.3
uvicorn==0.44.0
python-multipart==0.0.24
python-dotenv==1.2.2
pydantic==2.12.5
pydantic-settings==2.15.0
pypdf==6.16.2
sentence-transformers==6.0.0
chromadb==1.5.9
openai==2.31.0
slowapi==0.1.9
pytest==8.4.2
```

---

# 🎨 Frontend

The frontend is built using:

```text
React 19
+
Vite
+
JavaScript
+
CSS
```

The frontend source code is located in:

```text
frontend/src/
```

---

## `frontend/src/main.jsx`

This is the React entry point.

It loads the main React application into the browser.

---

## `frontend/src/App.jsx`

This is the main frontend application component.

It handles the primary user interface and application interaction.

---

## `frontend/src/App.css`

Contains styles used by the main application interface.

---

## `frontend/src/index.css`

Contains global CSS styles.

---

## `frontend/vite.config.js`

Contains Vite configuration used during development and production builds.

---

# ⚙️ Prerequisites

Before running CareerPilot AI locally, install the following:

| Requirement | Recommended | Purpose |
|---|---|---|
| Python | `3.12` | Backend |
| Node.js | `22+` | Frontend |
| npm | Bundled with Node.js | Frontend dependencies |
| Git | Latest | Source control |
| Docker | Latest | Containerized deployment |
| Docker Compose | Latest | Multi-container deployment |

Verify the installations:

```bash
python3 --version
node --version
npm --version
git --version
docker --version
docker compose version
```

---

# 🔑 Environment Configuration

CareerPilot AI uses environment variables for configuration and credentials.

**Do not commit real API keys or secrets to GitHub.**

---

# Backend `.env`

Create the following file in the project root:

```text
careerpilot-ai/.env
```

Example structure:

```env
API_KEY=your_api_key

LLM_API_KEY=your_llm_api_key
LLM_BASE_URL=your_llm_base_url
LLM_MODEL=your_llm_model

FRONTEND_URL=http://localhost:5173
```

### Environment Variables

| Variable | Purpose |
|---|---|
| `API_KEY` | API authentication |
| `LLM_API_KEY` | Credential for the configured LLM service |
| `LLM_BASE_URL` | Base URL of the LLM API |
| `LLM_MODEL` | Model used for answer generation |
| `FRONTEND_URL` | Frontend origin allowed by the backend |

Use the exact variable names expected by:

```text
app/core/config.py
```

---

# Frontend Environment

Create:

```text
frontend/.env
```

Example:

```env
VITE_API_BASE_URL=http://localhost:8000
```

This tells the Vite frontend where the backend API is running.

> Vite exposes variables to browser-side code only when they use the `VITE_` prefix.

---

# 🚀 Complete Local Setup

Follow these steps in order.

---

## Step 1 — Clone the Repository

```bash
git clone https://github.com/LalThota/careerpilot-ai.git
```

Move into the project:

```bash
cd careerpilot-ai
```

---

## Step 2 — Create Python Virtual Environment

Create a virtual environment:

```bash
python3.12 -m venv .venv
```

Activate it on Linux/macOS:

```bash
source .venv/bin/activate
```

On Windows:

```powershell
.venv\Scripts\activate
```

After activation, the terminal should show something similar to:

```text
(.venv)
```

---

## Step 3 — Upgrade pip

```bash
pip install --upgrade pip
```

---

## Step 4 — Install Backend Dependencies

```bash
pip install -r requirements.txt
```

This installs FastAPI, ChromaDB, Sentence Transformers, pypdf, OpenAI SDK, Pytest, and the other backend dependencies.

---

## Step 5 — Configure Backend `.env`

From the project root:

```bash
nano .env
```

Add the required environment variables:

```env
API_KEY=your_api_key
LLM_API_KEY=your_llm_api_key
LLM_BASE_URL=your_llm_base_url
LLM_MODEL=your_llm_model
FRONTEND_URL=http://localhost:5173
```

Save the file.

---

# ▶️ Run the Backend

From:

```text
careerpilot-ai/
```

run:

```bash
source .venv/bin/activate
uvicorn app.main:app --reload
```

The backend will normally be available at:

```text
http://localhost:8000
```

---

# 🔎 Backend Verification

Open:

```text
http://localhost:8000
```

FastAPI Swagger documentation:

```text
http://localhost:8000/docs
```

ReDoc documentation:

```text
http://localhost:8000/redoc
```

Health endpoint:

```text
http://localhost:8000/health
```

---

# 🎨 Frontend Setup

Open a **second terminal**.

Move into the frontend:

```bash
cd ~/careerpilot-ai/frontend
```

Install npm dependencies:

```bash
npm install
```

---

# 🔑 Configure Frontend `.env`

Create:

```bash
nano .env
```

Add:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Save the file.

---

# ▶️ Run the Frontend

Run:

```bash
npm run dev
```

Vite will start the frontend development server.

Open:

```text
http://localhost:5173
```

---

# 🖥️ Complete Local Development

You need two terminals.

### Terminal 1 — Backend

```bash
cd ~/careerpilot-ai

source .venv/bin/activate

uvicorn app.main:app --reload
```

Backend:

```text
http://localhost:8000
```

### Terminal 2 — Frontend

```bash
cd ~/careerpilot-ai/frontend

npm run dev
```

Frontend:

```text
http://localhost:5173
```

---

# 🧑‍💻 How to Use CareerPilot AI

## Step 1 — Open the Application

Open:

```text
http://localhost:5173
```

---

## Step 2 — Select a PDF

Select a PDF document using the upload interface.

---

## Step 3 — Upload the Document

Upload the PDF.

The frontend sends the document to the FastAPI backend.

---

## Step 4 — Document Processing

The backend processes the document:

```text
PDF
 ↓
Validation
 ↓
Text Extraction
 ↓
Chunking
 ↓
Embedding Generation
 ↓
ChromaDB
```

After successful indexing, the document is ready for questions.

---

## Step 5 — Ask Questions

Examples:

```text
Summarize this document.
```

```text
What technical skills are mentioned?
```

```text
What are the main requirements?
```

```text
What projects are mentioned?
```

```text
What programming languages are listed?
```

---

## Step 6 — RAG Retrieval

When the user asks a question:

```text
Question
 ↓
Question Embedding
 ↓
ChromaDB Similarity Search
 ↓
Document ID Filtering
 ↓
Relevant Chunks
```

---

## Step 7 — Generate Answer

The relevant chunks are provided as context to the LLM.

```text
Retrieved Context
       +
User Question
       ↓
      LLM
       ↓
Generated Answer
```

The answer is then returned to the frontend.

---

# 🔌 API Overview

The backend provides APIs for document processing and chat functionality.

## Root Endpoint

```http
GET /
```

Used to verify that the application is running.

---

## Health Endpoint

```http
GET /health
```

Used to check backend health.

---

## Document Upload

```http
POST /api/v1/documents/upload
```

Used to upload and process a PDF document.

General workflow:

```text
PDF
 ↓
Upload API
 ↓
Validation
 ↓
Text Extraction
 ↓
Chunking
 ↓
Embedding
 ↓
ChromaDB
```

---

## Chat

```http
POST /api/v1/chat
```

Used to ask questions about an indexed document.

The request contains the user's question and the relevant document identifier.

Conceptually:

```json
{
  "question": "Summarize the document.",
  "document_id": "document-id"
}
```

The exact request/response schema is defined by the backend models and API implementation.

---

# 🧪 Testing

Backend tests are located in:

```text
tests/
```

Run all tests:

```bash
pytest
```

Run with detailed output:

```bash
pytest -v
```

Run a specific test:

```bash
pytest tests/test_chunker.py
```

---

# 🧪 Frontend Testing / Verification

Run ESLint:

```bash
cd frontend
npm run lint
```

Build the frontend:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

---

# 🐳 Docker

CareerPilot AI supports Docker-based execution.

The project contains:

```text
Dockerfile
frontend/Dockerfile
docker-compose.yml
```

The backend and frontend can be built and started using Docker Compose.

---

# 🐳 Backend Dockerfile

The root:

```text
Dockerfile
```

creates the backend container.

It:

1. Uses Python 3.12.
2. Creates `/app` as the working directory.
3. Installs system build dependencies.
4. Installs Python dependencies.
5. Copies the backend application.
6. Copies local model data.
7. Creates persistent data directories.
8. Exposes port `8000`.
9. Starts Uvicorn.

---

# 🎨 Frontend Dockerfile

The file:

```text
frontend/Dockerfile
```

is responsible for building and serving the frontend application.

The frontend container is exposed through:

```text
http://localhost:5173
```

---

# 🐳 Docker Compose

The file:

```text
docker-compose.yml
```

defines two services:

```text
backend
frontend
```

Architecture:

```text
                 Docker Compose
                       │
             ┌─────────┴─────────┐
             │                   │
             ▼                   ▼
        Backend              Frontend
        :8000                  :5173
             │
             ▼
          ChromaDB
```

The backend has persistent Docker volumes for:

```text
/app/data/chroma
/app/data/uploads
```

---

# 🚀 Docker Setup

Make sure Docker is running.

From the project root:

```bash
cd ~/careerpilot-ai
```

Build the containers:

```bash
docker compose build
```

Start the application:

```bash
docker compose up
```

To run in the background:

```bash
docker compose up -d
```

---

# 🔎 Check Docker Containers

```bash
docker compose ps
```

or:

```bash
docker ps
```

You should see the frontend and backend containers running.

---

# 📜 Docker Logs

View all logs:

```bash
docker compose logs
```

Backend logs:

```bash
docker compose logs backend
```

Frontend logs:

```bash
docker compose logs frontend
```

Follow logs continuously:

```bash
docker compose logs -f
```

---

# 🔄 Rebuild After Code Changes

After changing application code:

```bash
docker compose up --build
```

Or:

```bash
docker compose build
docker compose up -d
```

---

# 🛑 Stop Docker Application

```bash
docker compose down
```

---

# 💾 Persistent Data

Docker Compose defines persistent volumes for application data.

## ChromaDB

```text
chroma_data
```

Mounted at:

```text
/app/data/chroma
```

Purpose:

```text
Persistent vector database storage
```

---

## Uploaded Documents

```text
uploads_data
```

Mounted at:

```text
/app/data/uploads
```

Purpose:

```text
Persistent uploaded document storage
```

These volumes allow application data to survive normal container recreation.

---

# 🔐 Security

CareerPilot AI includes several security-related components.

## API Authentication

API access is protected using API-key-based authentication.

Implementation:

```text
app/core/security.py
```

---

## Rate Limiting

The application uses:

```text
SlowAPI
```

to limit excessive API requests.

Implementation:

```text
app/core/rate_limit.py
```

---

## Security Headers

Security-related HTTP headers are configured through:

```text
app/core/security_headers.py
```

---

## CORS

The backend uses the configured frontend origin:

```env
FRONTEND_URL=http://localhost:5173
```

This allows the backend to control which frontend origin can communicate with the API.

---

## Secrets

Never hard-code credentials into source files.

Do not commit:

```text
.env
```

containing real secrets.

Use environment variables instead.

---

# 📦 Git Configuration

The project contains:

```text
.gitignore
```

and:

```text
.dockerignore
```

These files prevent unnecessary files and sensitive/local files from being included in Git or Docker build contexts.

Examples of files/directories that should not be committed include:

```text
.venv/
node_modules/
.env
__pycache__/
.pytest_cache/
```

---

# 🌿 Git Workflow

Check current status:

```bash
git status
```

Check remote repository:

```bash
git remote -v
```

Check current branch:

```bash
git branch --show-current
```

---

## Add Changes

```bash
git add .
```

---

## Commit Changes

```bash
git commit -m "Update CareerPilot AI"
```

---

## Push Changes

```bash
git push origin main
```

---

# 🐳 Docker Image Workflow

Before pushing Docker images, first verify that the application works locally.

Recommended sequence:

```text
Code Changes
     ↓
Local Testing
     ↓
Frontend Build
     ↓
Backend Tests
     ↓
Docker Build
     ↓
Docker Test
     ↓
Docker Tag
     ↓
Docker Push
     ↓
Git Push
```

---

# 🧪 Recommended Verification Checklist

Before considering the project ready for submission/deployment:

```text
[ ] Python environment works
[ ] Backend dependencies install successfully
[ ] Backend starts successfully
[ ] /health works
[ ] /docs opens successfully
[ ] Frontend dependencies install successfully
[ ] Frontend starts successfully
[ ] Frontend can communicate with backend
[ ] PDF upload works
[ ] Invalid files are rejected
[ ] PDF text extraction works
[ ] Text chunking works
[ ] Embeddings are generated
[ ] ChromaDB stores document data
[ ] Document ID is generated/used correctly
[ ] Chat request works
[ ] Relevant chunks are retrieved
[ ] Document filtering works
[ ] Different PDFs remain isolated
[ ] LLM response is generated
[ ] Sources/metadata are returned when available
[ ] pytest passes
[ ] npm run lint passes
[ ] npm run build passes
[ ] Docker backend builds
[ ] Docker frontend builds
[ ] docker compose up works
[ ] Docker containers communicate
[ ] Persistent volumes work
[ ] No API keys are committed
[ ] Git changes are pushed
[ ] Docker images are pushed
```

---

# ⚠️ Known Limitations

The current implementation has some practical limitations:

- PDF is the primary supported document format.
- Scanned/image-only PDFs may not provide usable text without OCR.
- Answer quality depends on PDF text extraction quality.
- Answer quality also depends on chunking and retrieval quality.
- LLM availability is required for answer generation.
- The current application uses API-key authentication rather than a complete user-account system.
- Local/container storage is used for ChromaDB and uploaded files.

---

# 🔮 Future Improvements

Possible future improvements include:

- OCR support for scanned PDFs
- DOCX support
- TXT support
- Markdown support
- Multiple-document conversations
- User accounts
- User-specific document collections
- Conversation history
- Document deletion
- Document renaming
- Hybrid search
- Retrieval reranking
- Streaming LLM responses
- Cloud object storage
- Production database integration
- Advanced authentication
- User dashboards

---

# 📋 Project Components Summary

| Component | Location | Responsibility |
|---|---|---|
| FastAPI Application | `app/main.py` | Backend entry point |
| Document API | `app/api/documents.py` | PDF upload/processing |
| Chat API | `app/api/chat.py` | Question answering |
| Configuration | `app/core/config.py` | Environment/configuration |
| Security | `app/core/security.py` | API authentication |
| Rate Limiting | `app/core/rate_limit.py` | Request limiting |
| Security Headers | `app/core/security_headers.py` | HTTP security headers |
| Chat Models | `app/models/chat.py` | Data validation/models |
| PDF Loader | `app/rag/loader.py` | PDF text extraction |
| Chunker | `app/rag/chunker.py` | Text splitting |
| Embeddings | `app/rag/embeddings.py` | Vector generation |
| Vector Store | `app/rag/vector_store.py` | ChromaDB |
| RAG Pipeline | `app/rag/pipeline.py` | Retrieval orchestration |
| LLM Service | `app/services/llm_service.py` | LLM communication |
| React Application | `frontend/src/App.jsx` | Main UI |
| React Entry | `frontend/src/main.jsx` | Frontend entry point |
| Frontend Styles | `frontend/src/App.css` | Application styling |
| Global Styles | `frontend/src/index.css` | Global CSS |
| Backend Tests | `tests/` | Automated testing |
| Backend Docker | `Dockerfile` | Backend container |
| Frontend Docker | `frontend/Dockerfile` | Frontend container |
| Docker Compose | `docker-compose.yml` | Full application orchestration |
| Python Dependencies | `requirements.txt` | Backend packages |

---

# 🧭 Quick Command Reference

## Backend

```bash
cd ~/careerpilot-ai

source .venv/bin/activate

pip install -r requirements.txt

uvicorn app.main:app --reload
```

Backend:

```text
http://localhost:8000
```

Swagger:

```text
http://localhost:8000/docs
```

---

## Frontend

```bash
cd ~/careerpilot-ai/frontend

npm install

npm run dev
```

Frontend:

```text
http://localhost:5173
```

---

## Tests

```bash
cd ~/careerpilot-ai

source .venv/bin/activate

pytest -v
```

---

## Frontend Lint

```bash
cd ~/careerpilot-ai/frontend

npm run lint
```

---

## Frontend Build

```bash
cd ~/careerpilot-ai/frontend

npm run build
```

---

## Docker

From the project root:

```bash
docker compose build
docker compose up -d
docker compose ps
```

Stop:

```bash
docker compose down
```

Logs:

```bash
docker compose logs -f
```

Rebuild:

```bash
docker compose up --build
```

---

# 🏁 Final Summary

CareerPilot AI is a complete full-stack AI document assistant based on a Retrieval-Augmented Generation architecture.

The complete system is:

```text
                         CareerPilot AI
                              │
              ┌───────────────┴───────────────┐
              │                               │
              ▼                               ▼
          Frontend                         Backend
       React + Vite                        FastAPI
              │                               │
              │                    ┌──────────┼──────────┐
              │                    │          │          │
              │                    ▼          ▼          ▼
              │                  PDF       RAG       Security
              │                Processing  Pipeline
              │                              │
              │                    ┌─────────┼─────────┐
              │                    │         │         │
              │                    ▼         ▼         ▼
              │                Chunking  Embedding  ChromaDB
              │                                        │
              │                                        ▼
              │                                  Retrieval
              │                                        │
              │                                        ▼
              │                                   LLM Service
              │                                        │
              └────────────────────────────────────────┘
                                                       │
                                                       ▼
                                                  AI Answer
```

The core RAG pipeline is:

```text
PDF
 ↓
Text Extraction
 ↓
Chunking
 ↓
Embedding Generation
 ↓
ChromaDB
 ↓
User Question
 ↓
Query Embedding
 ↓
Document-Specific Retrieval
 ↓
Relevant Context
 ↓
LLM
 ↓
Grounded Answer
 ↓
Frontend
```

CareerPilot AI combines:

```text
React
+
Vite
+
FastAPI
+
Python
+
pypdf
+
Sentence Transformers
+
all-MiniLM-L6-v2
+
ChromaDB
+
OpenAI Python SDK
+
SlowAPI
+
Pytest
+
Docker
+
Docker Compose
```

The project is organized into separate modules for:

```text
Frontend
Backend APIs
Security
Document Processing
Chunking
Embeddings
Vector Storage
RAG Retrieval
LLM Communication
Testing
Docker Deployment
```

This modular architecture makes the project easier to understand, test, maintain, extend, and deploy.
