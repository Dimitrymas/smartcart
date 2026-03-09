"""GraphQL types for AI chat."""
from datetime import datetime
from typing import Optional

import strawberry

from app.models.chat_thread import ChatThread, ChatMessage


@strawberry.type
class ChatMessageType:
    """A message in a chat thread."""

    id: str
    role: str
    content: str
    created_at: datetime

    @classmethod
    def from_model(cls, message: ChatMessage) -> "ChatMessageType":
        """Create type from ORM model."""
        return cls(
            id=message.id,
            role=message.role,
            content=message.content,
            created_at=message.created_at,
        )


@strawberry.type
class ChatThreadType:
    """A chat thread with AI."""

    id: str
    title: Optional[str]
    created_at: datetime
    last_message_at: Optional[datetime]

    @classmethod
    def from_model(cls, thread: ChatThread) -> "ChatThreadType":
        """Create type from ORM model."""
        return cls(
            id=thread.id,
            title=thread.title,
            created_at=thread.created_at,
            last_message_at=thread.last_message_at,
        )


@strawberry.type
class AiChatResult:
    """Result of an AI chat mutation."""

    message: str
    thread_id: str
