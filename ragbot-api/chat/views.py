import logging

import requests
from django.conf import settings
from django.db import transaction
from knowledge.models import VectorEmbedding
from pgvector.django import L2Distance
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from storage.models import UploadedFile
from user_auth.decorators import auth_required

from .models import ChatSession, Message, RetrievedContext

logger = logging.getLogger(__name__)

MAX_TITLE_LENGTH = 100
MAX_PAGE_SIZE = 50
DEFAULT_PAGE_SIZE = 20


@auth_required
class ChatSessionListView(APIView):
    def get(self, request):
        try:
            page = int(request.GET.get('page', 1))
            page_size = min(int(request.GET.get('page_size', DEFAULT_PAGE_SIZE)), MAX_PAGE_SIZE)
        except (ValueError, TypeError):
            return Response({"error": "Invalid pagination parameters"}, status=status.HTTP_400_BAD_REQUEST)

        sessions = ChatSession.objects.filter(
            user=request.user,
            is_deleted=False
        ).order_by('-updated_at')

        start = (page - 1) * page_size
        end = start + page_size
        paginated_sessions = sessions[start:end]

        data = [
            {
                "id": str(session.id),
                "title": session.title,
                "created_at": session.created_at.isoformat(),
                "updated_at": session.updated_at.isoformat(),
            }
            for session in paginated_sessions
        ]

        return Response({
            "sessions": data,
            "pagination": {
                "page": page,
                "page_size": page_size,
                "total": sessions.count()
            }
        })

    def post(self, request):
        title = (request.data.get("title") or "New Chat").strip()[:MAX_TITLE_LENGTH]
        if not title:
            title = "New Chat"

        try:
            session = ChatSession.objects.create(
                user=request.user,
                title=title
            )
            logger.info(f"Session {session.id} created for user {request.user.id}")
            return Response({
                "id": str(session.id),
                "title": session.title,
                "created_at": session.created_at.isoformat(),
                "updated_at": session.updated_at.isoformat(),
            }, status=status.HTTP_201_CREATED)
        except Exception as e:
            logger.error(f"Session creation failed: {str(e)}")
            return Response(
                {"error": "Failed to create session"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


@auth_required
class ChatSessionDetailView(APIView):
    def get(self, request, session_id):
        try:
            session = ChatSession.objects.get(
                id=session_id,
                user=request.user,
                is_deleted=False
            )
            return Response({
                "id": str(session.id),
                "title": session.title,
                "created_at": session.created_at.isoformat(),
                "updated_at": session.updated_at.isoformat(),
            })
        except ChatSession.DoesNotExist:
            return Response(
                {"error": "Session not found"},
                status=status.HTTP_404_NOT_FOUND
            )

    def patch(self, request, session_id):
        try:
            session = ChatSession.objects.get(
                id=session_id,
                user=request.user,
                is_deleted=False
            )
            title = (request.data.get("title") or "").strip()[:MAX_TITLE_LENGTH]
            if title:
                session.title = title
                session.save(update_fields=["title", "updated_at"])
                logger.info(f"Session {session_id} renamed to '{title}'")

            return Response({
                "id": str(session.id),
                "title": session.title,
                "updated_at": session.updated_at.isoformat(),
            })
        except ChatSession.DoesNotExist:
            return Response(
                {"error": "Session not found"},
                status=status.HTTP_404_NOT_FOUND
            )

    def delete(self, request, session_id):
        try:
            with transaction.atomic():
                session = ChatSession.objects.select_for_update().get(
                    id=session_id,
                    user=request.user,
                    is_deleted=False
                )
                session.is_deleted = True
                session.save(update_fields=["is_deleted", "updated_at"])
                Message.objects.filter(session=session).update(is_complete=False)

            logger.info(f"Session {session_id} deleted by user {request.user.id}")
            return Response({"message": "Session deleted"}, status=status.HTTP_200_OK)
        except ChatSession.DoesNotExist:
            return Response(
                {"error": "Session not found"},
                status=status.HTTP_404_NOT_FOUND
            )


@auth_required
class SessionMessageListView(APIView):
    def get(self, request, session_id):
        try:
            ChatSession.objects.get(
                id=session_id,
                user=request.user,
                is_deleted=False
            )
        except ChatSession.DoesNotExist:
            return Response(
                {"error": "Session not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        try:
            page = int(request.GET.get('page', 1))
            page_size = min(int(request.GET.get('page_size', 20)), MAX_PAGE_SIZE)
        except (ValueError, TypeError):
            return Response({"error": "Invalid pagination"}, status=status.HTTP_400_BAD_REQUEST)

        messages = Message.objects.filter(
            session_id=session_id
        ).order_by('created_at')

        start = (page - 1) * page_size
        end = start + page_size
        paginated_messages = messages[start:end]

        data = []
        for msg in paginated_messages:
            msg_data = {
                "id": str(msg.id),
                "role": msg.role,
                "content": msg.content,
                "is_complete": msg.is_complete,
                "created_at": msg.created_at.isoformat(),
            }

            if hasattr(msg, 'retrieved_contexts') and msg.retrieved_contexts.exists():
                msg_data["citations"] = [
                    {
                        "file_id": str(ctx.content_block.file.id),
                        "file_name": ctx.content_block.file.name,
                        "content_snippet": (
                            ctx.content_block.content[:200] + "..."
                            if len(ctx.content_block.content) > 200
                            else ctx.content_block.content
                        ),
                    }
                    for ctx in msg.retrieved_contexts.select_related('content_block__file')
                ]

            data.append(msg_data)

        return Response({
            "messages": data,
            "pagination": {
                "page": page,
                "page_size": page_size,
                "total": messages.count()
            }
        })


@auth_required
class ChatMessageView(APIView):
    def post(self, request, session_id):
        try:
            session = ChatSession.objects.get(
                id=session_id,
                user=request.user,
                is_deleted=False
            )
        except ChatSession.DoesNotExist:
            return Response({"error": "Session not found"}, status=status.HTTP_404_NOT_FOUND)

        message_text = request.data.get("message", "").strip()
        file_ids = request.data.get("file_ids", [])
        if not message_text:
            return Response({"error": "Message is required"}, status=status.HTTP_400_BAD_REQUEST)

        if file_ids:
            valid_count = UploadedFile.objects.filter(
                id__in=file_ids,
                user=request.user,
                is_deleted=False,
                status='indexed'
            ).count()
            if valid_count != len(file_ids):
                return Response({"error": "Invalid file selection"}, status=status.HTTP_400_BAD_REQUEST)

        context_blocks = []
        try:
            embed_response = requests.post(f"{settings.OLLAMA_HOST}/api/embed", json={
                "model": settings.EMBEDDING_MODEL,
                "input": message_text
            }, timeout=30)
            embed_response.raise_for_status()
            query_vector = embed_response.json()["embeddings"][0]

            vector_query = VectorEmbedding.objects.select_related(
                'content_block__file'
            ).order_by(L2Distance('vector', query_vector))

            if file_ids:
                vector_query = vector_query.filter(content_block__file_id__in=file_ids)

            embeddings = vector_query[:5]
            context_blocks = [emb.content_block for emb in embeddings]

        except Exception as e:
            logger.error(f"Retrieval failed: {str(e)}")

        context_text = "\n\n".join([
            f"[{block.file.name}] {block.content}"
            for block in context_blocks
        ]) if context_blocks else "No relevant context provided."

        try:
            payload = {
                "model": settings.LLM_MODEL,
                "prompt": (
                    f"Use ONLY the following context to answer the question. "
                    f"If the answer is not in the context, say 'I cannot answer based on the provided documents.'\n\n"
                    f"Context:\n{context_text}\n\nQuestion: {message_text}\n\nAnswer:"
                ),
            }
            llm_response = requests.post(
                f"{settings.OLLAMA_HOST}/api/generate",
                json=payload,
                timeout=120
            )
            llm_response.raise_for_status()
            answer = llm_response.json().get("response", "").strip()
        except Exception as e:
            logger.error(f"LLM failed: {str(e)}")
            answer = "I'm sorry, I encountered an error while generating a response."

        with transaction.atomic():
            Message.objects.create(session=session, role="user", content=message_text)
            assistant_msg = Message.objects.create(
                session=session,
                role="assistant",
                content=answer,
                is_complete=True
            )
            for block in context_blocks:
                RetrievedContext.objects.create(
                    message=assistant_msg,
                    content_block=block,
                    similarity_score=0.0
                )

        citations = [
            {
                "file_id": str(block.file.id),
                "file_name": block.file.name,
                "content_snippet": block.content[:200] + "..." if len(block.content) > 200 else block.content
            }
            for block in context_blocks
        ]

        return Response({
            "content": answer,
            "citations": citations
        })
