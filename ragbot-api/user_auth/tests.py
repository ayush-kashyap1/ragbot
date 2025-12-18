import argparse
import hashlib
import os
import sys
from pathlib import Path
from typing import List, Dict

import numpy as np
import requests

try:
    from PyPDF2 import PdfReader
except ImportError:
    print("PyPDF2 not found. Install with: pip install PyPDF2")
    sys.exit(1)

try:
    from docx import Document
except ImportError:
    print("python-docx not found. Install with: pip install python-docx")
    sys.exit(1)


class TerminalRAG:
    def __init__(self, ollama_host="http://localhost:11434"):
        self.ollama_host = ollama_host
        self.embedding_model = "nomic-embed-text:latest"
        self.llm_model = "qwen3:4b"
        self.documents: List[Dict] = []
        self.embeddings: List[np.ndarray] = []
        self.doc_ids: List[str] = []

    def load_document(self, file_path: str):
        """Load and extract text from file"""
        path = Path(file_path)
        if not path.exists():
            raise FileNotFoundError(f"File not found: {file_path}")

        text = ""
        if path.suffix.lower() == ".pdf":
            reader = PdfReader(path)
            for page in reader.pages:
                text += page.extract_text() or ""
        elif path.suffix.lower() == ".txt":
            with open(path, "r", encoding="utf-8", errors="ignore") as f:
                text = f.read()
        elif path.suffix.lower() == ".docx":
            doc = Document(path)
            text = "\n".join([para.text for para in doc.paragraphs])
        else:
            raise ValueError(f"Unsupported file type: {path.suffix}")

        chunks = self._chunk_text(text)
        doc_id = hashlib.md5(str(path).encode()).hexdigest()

        for i, chunk in enumerate(chunks):
            if chunk.strip():
                self.documents.append({
                    "id": f"{doc_id}_{i}",
                    "content": chunk,
                    "metadata": {
                        "source": str(path.name),
                        "chunk": i
                    }
                })

        print(f"✅ Loaded {len(chunks)} chunks from {path.name}")

    def _chunk_text(self, text: str, chunk_size: int = 500) -> List[str]:
        """Simple chunking by sentence-aware splitting"""
        import re
        sentences = re.split(r'(?<=[.!?])\s+', text)
        chunks = []
        current_chunk = ""

        for sent in sentences:
            if len(current_chunk) + len(sent) < chunk_size:
                current_chunk += sent + " "
            else:
                if current_chunk:
                    chunks.append(current_chunk.strip())
                current_chunk = sent + " "
        if current_chunk:
            chunks.append(current_chunk.strip())

        return chunks

    def embed_text(self, text: str) -> List[float]:
        """Get embedding from Ollama"""
        response = requests.post(f"{self.ollama_host}/api/embed", json={
            "model": self.embedding_model,
            "input": text
        }, timeout=30)
        response.raise_for_status()
        return response.json()["embeddings"][0]

    def index_documents(self):
        """Create embeddings for all documents"""
        print("🧠 Generating embeddings...")
        self.embeddings = []
        self.doc_ids = []

        for doc in self.documents:
            embedding = self.embed_text(doc["content"])
            self.embeddings.append(np.array(embedding))
            self.doc_ids.append(doc["id"])

        print(f"✅ Indexed {len(self.documents)} chunks")

    def retrieve(self, query: str, top_k: int = 3) -> List[Dict]:
        """Find most relevant chunks"""
        if not self.embeddings:
            return []

        query_embedding = np.array(self.embed_text(query))
        similarities = []

        for i, emb in enumerate(self.embeddings):
            sim = np.dot(query_embedding, emb) / (np.linalg.norm(query_embedding) * np.linalg.norm(emb))
            similarities.append((sim, i))

        similarities.sort(reverse=True)
        top_indices = [idx for _, idx in similarities[:top_k]]

        results = []
        for idx in top_indices:
            doc = self.documents[idx]
            results.append({
                "content": doc["content"],
                "source": doc["metadata"]["source"],
                "score": similarities[[i for i, (_, j) in enumerate(similarities) if j == idx][0]][0]
            })

        return results

    def generate_response(self, query: str, context: List[Dict]) -> str:
        """Generate answer using LLM"""
        if context:
            context_text = "\n\n".join([f"[{c['source']}] {c['content']}" for c in context])
            prompt = (
                f"Use ONLY the following context to answer the question. "
                f"If the answer is not in the context, say 'I don't know based on the provided documents.'\n\n"
                f"Context:\n{context_text}\n\nQuestion: {query}\n\nAnswer:"
            )
        else:
            prompt = f"Answer the question: {query}\n\nAnswer:"

        response = requests.post(f"{self.ollama_host}/api/generate", json={
            "model": self.llm_model,
            "prompt": prompt,
            "stream": False
        }, timeout=120)
        response.raise_for_status()
        return response.json()["response"].strip()

    def chat(self):
        """Main chat loop"""
        print("\n💬 RAG Chatbot Ready!")
        print("Type 'quit' to exit, 'clear' to reset context\n")

        while True:
            try:
                query = input("You: ").strip()
                if query.lower() == "quit":
                    break
                if query.lower() == "clear":
                    os.system('cls' if os.name == 'nt' else 'clear')
                    print("Context cleared.\n")
                    continue
                if not query:
                    continue

                context = self.retrieve(query)

                response = self.generate_response(query, context)

                print(f"\nBot: {response}\n")
                if context:
                    print("📚 Sources:")
                    for c in context:
                        print(f"  - {c['source']}")
                print()

            except KeyboardInterrupt:
                break
            except Exception as e:
                print(f"❌ Error: {e}\n")

        print("Goodbye!")


def main():
    parser = argparse.ArgumentParser(description="Terminal RAG Chatbot")
    parser.add_argument("files", nargs="+", help="Files to load (PDF, TXT, DOCX)")
    parser.add_argument("--host", default="http://localhost:11434", help="Ollama host")
    args = parser.parse_args()

    try:
        requests.get(f"{args.host}/")
    except:
        print("❌ Ollama not running. Start with: ollama serve")
        sys.exit(1)

    bot = TerminalRAG(ollama_host=args.host)

    for file_path in args.files:
        try:
            bot.load_document(file_path)
        except Exception as e:
            print(f"❌ Failed to load {file_path}: {e}")

    if not bot.documents:
        print("❌ No documents loaded. Exiting.")
        sys.exit(1)

    bot.index_documents()
    bot.chat()


if __name__ == "__main__":
    main()
