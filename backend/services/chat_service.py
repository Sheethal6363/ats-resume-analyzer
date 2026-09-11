import logging
from datetime import datetime, timezone
from backend.models import db, Conversation, Message
from backend.services.ai_service import AIService

logger = logging.getLogger(__name__)


class ChatService:
    """Business logic for conversation and message management."""

    def __init__(self, ai_service: AIService, max_context_messages: int = 10):
        self.ai_service = ai_service
        self.max_context_messages = max_context_messages

    def create_conversation(self, user_id=None, session_id=None, title="New Chat") -> Conversation:
        """Create a new conversation."""
        conversation = Conversation(
            user_id=user_id,
            session_id=session_id,
            title=title
        )
        db.session.add(conversation)
        db.session.commit()
        return conversation

    def get_user_conversations(self, user_id=None, session_id=None) -> list:
        """Fetch all conversations for a user or session, ordered by updated_at desc."""
        query = Conversation.query
        if user_id:
            query = query.filter_by(user_id=user_id)
        elif session_id:
            query = query.filter_by(session_id=session_id)
        else:
            return []

        return query.order_by(Conversation.updated_at.desc()).all()

    def get_conversation_by_id(self, conversation_id: int, user_id=None, session_id=None) -> Conversation:
        """Fetch conversation by ID ensuring ownership."""
        conversation = Conversation.query.get(conversation_id)
        if not conversation:
            return None
        
        # Check authorization if user_id or session_id is provided
        if user_id and conversation.user_id != user_id:
            return None
        if not user_id and session_id and conversation.session_id != session_id:
            return None

        return conversation

    def process_chat_message(self, user_message: str, conversation_id=None, user_id=None, session_id=None) -> dict:
        """
        Main entry point for chat interaction:
        1. Find or create conversation.
        2. Save user message.
        3. Fetch recent message history for context.
        4. Query AI Service.
        5. Save assistant response message.
        6. Update conversation title if new.
        7. Return structured result.
        """
        if not user_message or not user_message.strip():
            raise ValueError("Message cannot be empty.")

        user_message = user_message.strip()

        # Find existing or create new conversation
        conversation = None
        if conversation_id:
            conversation = self.get_conversation_by_id(conversation_id, user_id, session_id)

        if not conversation:
            # Generate a title from the first 30 characters of the user message
            title = user_message[:35] + ("..." if len(user_message) > 35 else "")
            conversation = self.create_conversation(user_id=user_id, session_id=session_id, title=title)

        # Save user message to database
        user_msg_obj = Message(
            conversation_id=conversation.id,
            role='user',
            content=user_message,
            timestamp=datetime.now(timezone.utc)
        )
        db.session.add(user_msg_obj)
        db.session.commit()

        # Fetch recent message history for AI context window
        recent_messages = (
            Message.query
            .filter_by(conversation_id=conversation.id)
            .order_by(Message.timestamp.asc())
            .all()
        )

        # Limit context window to max_context_messages
        if len(recent_messages) > self.max_context_messages:
            recent_messages = recent_messages[-self.max_context_messages:]

        context_messages = [
            {"role": msg.role, "content": msg.content}
            for msg in recent_messages
        ]

        # Generate AI response
        ai_response_text = self.ai_service.generate_response(context_messages)

        # Save assistant message to database
        assistant_msg_obj = Message(
            conversation_id=conversation.id,
            role='assistant',
            content=ai_response_text,
            timestamp=datetime.now(timezone.utc)
        )
        db.session.add(assistant_msg_obj)

        # Update conversation timestamp & auto-generate title if title is default
        conversation.updated_at = datetime.now(timezone.utc)
        if conversation.title in ["New Chat", "Untitled"]:
            conversation.title = user_message[:35] + ("..." if len(user_message) > 35 else "")

        db.session.commit()

        return {
            "success": True,
            "conversation_id": conversation.id,
            "title": conversation.title,
            "user_message": user_msg_obj.to_dict(),
            "response": assistant_msg_obj.to_dict()
        }

    def rename_conversation(self, conversation_id: int, new_title: str, user_id=None, session_id=None) -> bool:
        """Rename a conversation."""
        conv = self.get_conversation_by_id(conversation_id, user_id, session_id)
        if not conv:
            return False
        conv.title = new_title.strip() or "Untitled Chat"
        conv.updated_at = datetime.now(timezone.utc)
        db.session.commit()
        return True

    def delete_conversation(self, conversation_id: int, user_id=None, session_id=None) -> bool:
        """Delete a conversation and all related messages."""
        conv = self.get_conversation_by_id(conversation_id, user_id, session_id)
        if not conv:
            return False
        db.session.delete(conv)
        db.session.commit()
        return True

    def search_conversations(self, query_str: str, user_id=None, session_id=None) -> list:
        """Search conversations by title or message content."""
        if not query_str:
            return []

        search_term = f"%{query_str}%"
        conv_ids_with_messages = (
            db.session.query(Message.conversation_id)
            .filter(Message.content.ilike(search_term))
            .subquery()
        )

        query = Conversation.query.filter(
            (Conversation.title.ilike(search_term)) |
            (Conversation.id.in_(conv_ids_with_messages))
        )

        if user_id:
            query = query.filter_by(user_id=user_id)
        elif session_id:
            query = query.filter_by(session_id=session_id)

        return query.order_by(Conversation.updated_at.desc()).all()

    def export_conversation(self, conversation_id: int, user_id=None, session_id=None) -> str:
        """Export conversation messages into formatted plaintext."""
        conv = self.get_conversation_by_id(conversation_id, user_id, session_id)
        if not conv:
            return None

        lines = [
            f"==========================================",
            f"AI Chatbot Export: {conv.title}",
            f"Date: {conv.created_at.strftime('%Y-%m-%d %H:%M:%S UTC') if conv.created_at else ''}",
            f"==========================================\n"
        ]

        for msg in conv.messages:
            sender = "YOU" if msg.role == 'user' else "AI ASSISTANT"
            timestamp = msg.timestamp.strftime('%H:%M:%S') if msg.timestamp else ''
            lines.append(f"[{timestamp}] {sender}:")
            lines.append(msg.content)
            lines.append("-" * 40 + "\n")

        return "\n".join(lines)
