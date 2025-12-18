import json
import logging

import requests
from asgiref.sync import sync_to_async
from channels.generic.websocket import AsyncWebsocketConsumer
from chat.models import ChatSession, Message, RetrievedContext
from django.conf import settings
from django.utils import timezone
from knowledge.models import VectorEmbedding
from pgvector.django import L2Distance
from storage.models import UploadedFile

logger = logging.getLogger(__name__)


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.session_id = self.scope['url_route']['kwargs']['session_id']
        self.user = self.scope.get("user")

        if not self.user or not await self.session_exists(self.session_id, self.user.id):
            await self.close(code=4001)
            return

        await self.accept()

    async def disconnect(self, close_code):
        pass

    async def receive(self, text_data):
        try:
            data = json.loads(text_data)
            message_text = data.get("message", "").strip()
            file_ids = data.get("file_ids", [])

            if not message_text:
                await self.send_error("Message is required")
                return

            if not await self.validate_files(file_ids, self.user.id):
                await self.send_error("Invalid file selection")
                return

            await self.save_message(self.session_id, "user", message_text)

            await self.stream_assistant_response(message_text, file_ids)

        except Exception as e:
            logger.error(f"Chat consumer error: {str(e)}")
            await self.send_error("An error occurred during message processing")

    async def stream_assistant_response(self, query: str, file_ids: list):
        try:
            context_blocks = await self.retrieve_context(query, file_ids)
            context_text = "\n\n".join([
                f"[{block.file.name}] {block.content}"
                for block in context_blocks
            ])

            full_response = ""
            payload = {
                "model": settings.LLM_MODEL,
                "prompt": (
                    f"Use ONLY the following context to answer the question. "
                    f"If the answer is not in the context, say 'I cannot answer based on the provided documents.'\n\n"
                    f"Context:\n{context_text}\n\nQuestion: {query}\n\nAnswer:"
                ),
                "stream": True,
            }

            response = requests.post(
                f"{settings.OLLAMA_HOST}/api/generate",
                json=payload,
                stream=True,
                timeout=120
            )

            for line in response.iter_lines():
                if line:
                    try:
                        json_line = json.loads(line)
                        token = json_line.get("response", "")
                        full_response += token

                        await self.send(text_data=json.dumps({
                            "type": "stream_token",
                            "token": token
                        }))

                        if json_line.get("done"):
                            break
                    except json.JSONDecodeError:
                        continue

            assistant_message = await self.save_message(
                self.session_id, "assistant", full_response, is_complete=True
            )

            citations = []
            for block in context_blocks:
                await self.save_citation(assistant_message.id, block)
                citations.append({
                    "file_id": str(block.file.id),
                    "file_name": block.file.name,
                    "content_snippet": block.content[:200] + "..." if len(block.content) > 200 else block.content
                })

            await self.send(text_data=json.dumps({
                "type": "stream_end",
                "citations": citations
            }))

        except Exception as e:
            logger.error(f"Streaming error: {str(e)}")
            await self.send_error("Failed to generate response. Please try again.")

    async def send_error(self, message: str):
        await self.send(text_data=json.dumps({
            "type": "error",
            "message": message
        }))

    @sync_to_async
    def session_exists(self, session_id: str, user_id: str) -> bool:
        return ChatSession.objects.filter(
            id=session_id,
            user_id=user_id,
            is_deleted=False
        ).exists()

    @sync_to_async
    def validate_files(self, file_ids: list, user_id: str) -> bool:
        if not file_ids:
            return True
        return UploadedFile.objects.filter(
            id__in=file_ids,
            user_id=user_id,
            is_deleted=False,
            status='indexed'
        ).count() == len(file_ids)

    @sync_to_async
    def retrieve_context(self, query: str, file_ids: list):
        """Retrieve top 5 relevant chunks using pgvector"""
        embed_response = requests.post(f"{settings.OLLAMA_HOST}/api/embed", json={
            "model": settings.EMBEDDING_MODEL,
            "input": query
        })
        query_vector = embed_response.json()["embeddings"][0]

        vector_query = VectorEmbedding.objects.select_related(
            'content_block__file'
        ).order_by(L2Distance('vector', query_vector))

        if file_ids:
            vector_query = vector_query.filter(content_block__file_id__in=file_ids)

        embeddings = list(vector_query[:5])
        return [emb.content_block for emb in embeddings]

    @sync_to_async
    def save_message(self, session_id: str, role: str, content: str, is_complete: bool = False):
        return Message.objects.create(
            session_id=session_id,
            role=role,
            content=content,
            is_complete=is_complete,
            created_at=timezone.now()
        )

    @sync_to_async
    def save_citation(self, message_id: str, content_block):
        return RetrievedContext.objects.create(
            message_id=message_id,
            content_block=content_block,
            similarity_score=0.0
        )
