# 📚 File-Chat RAG Chatbot

A **"Chat with your files"** RAG (Retrieval-Augmented Generation) application that lets users **upload documents and images**, then **chat with an AI assistant** grounded in the uploaded content.

Built with a **modern, responsive UI** inspired by ChatGPT and Qwen, and powered by **open-source local AI models**.

---

## 🌟 Features

- ✅ **File Upload**: PDF, TXT, DOCX, PNG, JPG, JPEG
- ✅ **Multi-modal RAG**:
  - **Text documents**: Full-text extraction + semantic search
  - **Images**: OCR + AI captioning for semantic understanding
- ✅ **Chat Interface**:
  - Multi-file context selection per chat
  - Source citations with snippets
  - Session history management
- ✅ **Secure Auth**: HTTP-only cookies with token rotation
- ✅ **Cloud Storage**: Supabase Storage for file handling
- ✅ **Local AI**: Runs entirely on your machine (no external APIs for core RAG)

---

## 🏗️ Tech Stack

### 🖥️ Frontend (React + Vite)
- **Framework**: React 18 + TypeScript
- **Styling**: Tailwind CSS + SCSS (BEM methodology)
- **State**: Custom context + useReducer
- **Routing**: React Router DOM
- **UI**: ChatGPT/Qwen-inspired responsive design

### ⚙️ Backend (Django)
- **Framework**: Django 5 + Django REST Framework
- **Database**: PostgreSQL + `pgvector` (for vector similarity search)
- **Auth**: Custom token-based (no Django auth)
- **File Storage**: Supabase Storage
- **Async**: Django Channels (partial WebSocket support)

### 🤖 AI Models (Local via Ollama or pip)

| Component | Model / Tool | Purpose |
|----------|-------------|--------|
| **LLM (Vision)** | `qwen3:4b` | Image captioning for semantic search |
| **Embedding** | `nomic-embed-text:latest` | Vector embeddings for RAG retrieval |
| **OCR** | Tesseract (`pytesseract`) | Extract text from images |
| **Image Processing** | Pillow (PIL) | Image loading for OCR |
| **PDF Parser** | PyPDF2 | Extract text from PDF documents |
| **DOCX Parser** | python-docx | Extract text from Word documents |


> 💡 **All AI runs locally** — no data leaves your machine.

---

## 📁 Project Structure

```
ragbot/
├── ragbot-ui/          # React frontend (Vite + TS)
├── ragbot-api/         # Django backend
│   ├── user_auth/      # Custom authentication
│   ├── storage/        # File upload + Supabase integration
│   ├── knowledge/      # RAG ingestion pipeline          
│   └── chat/           # Chat sessions + REST API
└── readme.md/               # Project documentation
```

---

## ⚙️ Setup Instructions

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL 14+ with `pgvector`
- Ollama (`ollama serve`)
- Tesseract OCR (for image text extraction)

### 1. Backend Setup

```bash
# Clone and setup
git clone https://github.com/yourname/ragbot.git
cd ragbot/ragbot-api

# Create virtual environment
python -m venv .venv
source .venv/bin/activate  # Linux/macOS
# .venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Set up database
createdb ragbot  # or use existing DB

# Run migrations
python manage.py migrate

# Create first user
python manage.py createdevuser --email admin@example.com --password admin123456

# Start server
python manage.py runserver 8000
```

### 2. Frontend Setup

```bash
cd ../ragbot-ui

# Install dependencies
npm install

# Create .env file (see below)
cp .env.example .env

# Start dev server
npm run dev
```

---

## 🔑 Environment Variables

### Backend (`.env` in `ragbot-api/`)
```env
# Django
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database
DB_NAME=ragbot
DB_USER=postgres
DB_PASSWORD=your-db-password
DB_HOST=localhost
DB_PORT=5432

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SECRET_KEY=your-service-role-key
SUPABASE_STORAGE_BUCKET_NAME=ragbot

# Ollama
OLLAMA_HOST=http://localhost:11434
EMBEDDING_MODEL=nomic-embed-text:latest
LLM_MODEL=qwen3:4b

# Auth tokens
ACCESS_TOKEN_LIFETIME_MINUTES=15
REFRESH_TOKEN_LIFETIME_DAYS=7
```

### Frontend (`.env` in `ragbot-ui/`)
```env
VITE_API_URL=http://localhost:8000
VITE_WEBSOCKET_URL=ws://localhost:8001
VITE_MAX_UPLOAD_SIZE=10485760
```

---

## 🤖 AI Model Setup

### Pull Models via Ollama
```bash
# Embedding model (required)
ollama pull nomic-embed-text:latest

# LLM (required)
ollama pull qwen3:4b

```

### Install OCR (Tesseract)
- **Windows**: [Download installer](https://github.com/UB-Mannheim/tesseract/wiki) and `pip install pytesseract`
- **macOS**: `brew install tesseract`
- **Linux**: `sudo apt install tesseract-ocr`

---

## 🚀 Usage

1. **Upload files**: Use the "Upload files" button or drag-and-drop
2. **Create chat**: Click "New chat" and name your session
3. **Select context**: Choose files to include in RAG context
4. **Ask questions**: The AI will answer using only your uploaded content
5. **View sources**: Citations show which file snippets were used(Depends on Model)

---

## 🌐 Current Architecture

### Data Flow
```
User Upload → Supabase Storage → Text/Image Extraction → 
Embedding → pgvector → Semantic Search → LLM → Response
```

### Authentication Flow
```
Login → HTTP-only access_token + HttpOnly refresh_token → 
Auto-refresh on expiration → Full logout cleanup
```

---

## ⚠️ Known Limitations

### Memory Constraints
- **WebSocket streaming** is partially implemented but **disabled by default**
- Running `qwen3:4b` + `nomic-embed-text` simultaneously requires **≥16GB RAM**
- On lower-memory systems, the app falls back to **REST-based chat** (no streaming)

### Ingestion Pipeline
- **PDF handling**: Basic text extraction (no table/image extraction)
- **Image processing**: OCR only (no advanced vision models)
- **Chunking**: Simple paragraph-based (no recursive/semantic chunking)

---

## 🚧 Partial WebSocket Implementation

WebSocket support exists via Django Channels but is **disabled right now** due to:

1. **RAM limitations** on development machines
2. **Complexity** of managing async ingestion + streaming
3. **Priority** on core RAG functionality

The infrastructure is in place — simply uncomment ASGI routing to enable streaming.

---

## 🔮 Future Enhancements

### Near-term
- [ ] **Async file ingestion** (Celery + Redis)
- [ ] **Advanced chunking** (recursive, semantic)
- [ ] **Rate limiting** on chat endpoints
- [ ] **File preview** (PDF/image thumbnails)

### Long-term
- [ ] **Multi-modal models** (LLaVA for better image understanding)
- [ ] **Hybrid search** (keyword + vector)
- [ ] **Docker Compose** deployment
- [ ] **Mobile app** (React Native)

---

## 📄 License

This project is open-source under the MIT License.

---

## 🙏 Acknowledgements

- **Ollama** for making local LLMs accessible
- **Supabase** for generous free-tier storage
- **pgvector** for efficient similarity search
- **Tesseract** for open-source OCR
- **ChatGPT/Qwen** for UI inspiration

---

> 💡 **Note**: This project demonstrates a **complete, private RAG pipeline** using only open-source/local tools. All user data remains on your machine — perfect for sensitive documents!