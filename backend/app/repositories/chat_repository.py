"""Repository for ChatThread and ChatMessage operations."""
from datetime import datetime, UTC
from typing import Optional
from uuid import uuid4

from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.chat_thread import ChatThread, ChatMessage


class ChatRepository:
    """CRUD operations for chat threads and messages."""

    # =========================================================================
    # Thread operations
    # =========================================================================

    @staticmethod
    async def create_thread(
        session: AsyncSession,
        user_id: str,
        title: Optional[str] = None,
    ) -> ChatThread:
        """Create a new chat thread."""
        thread = ChatThread(user_id=user_id, title=title)
        session.add(thread)
        await session.flush()
        return thread

    @staticmethod
    async def create_thread_with_id(
        session: AsyncSession,
        thread_id: str,
        user_id: str,
        title: Optional[str] = None,
    ) -> ChatThread:
        """Create a new chat thread with a specific ID."""
        thread = ChatThread(
            id=thread_id,
            user_id=user_id,
            title=title,
            created_at=datetime.now(UTC),
        )
        session.add(thread)
        await session.flush()
        return thread

    @staticmethod
    async def update_thread_title(
        session: AsyncSession,
        thread_id: str,
        title: str,
    ) -> None:
        """Update thread title."""
        result = await session.execute(
            select(ChatThread).where(ChatThread.id == thread_id)
        )
        thread = result.scalar_one_or_none()
        if thread:
            thread.title = title
            await session.flush()

    @staticmethod
    async def get_or_create_thread(
        session: AsyncSession,
        user_id: str,
        thread_id: Optional[str] = None,
    ) -> ChatThread:
        """
        Get existing thread or create a new one (for AI chat).

        Args:
            session: Database session
            user_id: User ID
            thread_id: Optional thread ID to retrieve

        Returns:
            ChatThread instance
        """
        if thread_id:
            result = await session.execute(
                select(ChatThread).where(
                    ChatThread.id == thread_id,
                    ChatThread.user_id == user_id,
                )
            )
            thread = result.scalar_one_or_none()
            if thread:
                return thread

        # Create new thread
        thread = ChatThread(
            id=str(uuid4()),
            user_id=user_id,
            title=None,
            created_at=datetime.now(UTC),
        )
        session.add(thread)
        await session.flush()
        return thread

    @staticmethod
    async def get_thread_by_id(
        session: AsyncSession,
        thread_id: str,
    ) -> Optional[ChatThread]:
        """Get thread by ID without messages."""
        result = await session.execute(
            select(ChatThread).where(ChatThread.id == thread_id)
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def list_user_threads(
        session: AsyncSession,
        user_id: str,
        limit: int = 20,
        offset: int = 0,
    ) -> list[ChatThread]:
        """List user's chat threads ordered by last activity."""
        result = await session.execute(
            select(ChatThread)
            .where(ChatThread.user_id == user_id)
            .order_by(ChatThread.last_message_at.desc().nulls_last())
            .limit(limit)
            .offset(offset)
        )
        return list(result.scalars().all())

    @staticmethod
    async def delete_thread(
        session: AsyncSession,
        thread_id: str,
    ) -> bool:
        """Delete a thread and all its messages (via cascade)."""
        result = await session.execute(
            delete(ChatThread).where(ChatThread.id == thread_id)
        )
        await session.flush()
        return result.rowcount > 0

    @staticmethod
    async def update_thread_timestamp(
        session: AsyncSession,
        thread_id: str,
    ) -> None:
        """Update thread's last_message_at timestamp."""
        result = await session.execute(
            select(ChatThread).where(ChatThread.id == thread_id)
        )
        thread = result.scalar_one_or_none()
        if thread:
            thread.last_message_at = datetime.now(UTC)
            await session.flush()

    # Alias for compatibility
    update_last_message_at = update_thread_timestamp

    # =========================================================================
    # Message operations
    # =========================================================================

    @staticmethod
    async def create_message(
        session: AsyncSession,
        thread_id: str,
        role: str,
        content: str,
        meta: Optional[dict] = None,
    ) -> ChatMessage:
        """
        Create a new message in a thread.

        Args:
            session: Database session
            thread_id: Thread ID
            role: Message role (user, assistant, system)
            content: Message content
            meta: Optional metadata dict

        Returns:
            Created ChatMessage
        """
        message = ChatMessage(
            id=str(uuid4()),
            thread_id=thread_id,
            role=role,
            content=content,
            meta=meta,
            created_at=datetime.now(UTC),
        )
        session.add(message)
        await session.flush()
        return message

    @staticmethod
    async def get_thread_messages(
        session: AsyncSession,
        thread_id: str,
        limit: int = 50,
    ) -> list[ChatMessage]:
        """
        Get messages for a thread ordered by creation time (for AI context).

        Args:
            session: Database session
            thread_id: Thread ID
            limit: Maximum number of messages to return

        Returns:
            List of ChatMessage ordered by created_at asc
        """
        result = await session.execute(
            select(ChatMessage)
            .where(ChatMessage.thread_id == thread_id)
            .order_by(ChatMessage.created_at.asc())
            .limit(limit)
        )
        return list(result.scalars().all())

    @staticmethod
    async def get_messages(
        session: AsyncSession,
        thread_id: str,
        limit: int = 50,
        offset: int = 0,
    ) -> list[ChatMessage]:
        """Get messages from a thread with pagination (for UI)."""
        result = await session.execute(
            select(ChatMessage)
            .where(ChatMessage.thread_id == thread_id)
            .order_by(ChatMessage.created_at.asc())
            .limit(limit)
            .offset(offset)
        )
        return list(result.scalars().all())

    @staticmethod
    async def get_message_by_id(
        session: AsyncSession,
        message_id: str,
    ) -> Optional[ChatMessage]:
        """Get message by ID."""
        result = await session.execute(
            select(ChatMessage).where(ChatMessage.id == message_id)
        )
        return result.scalar_one_or_none()
