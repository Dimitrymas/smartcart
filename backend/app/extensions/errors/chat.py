from app.extensions.errors.base import BaseDomainError


class ChatThreadNotFoundError(BaseDomainError):
    """Chat thread not found."""
    CODE = "chat_thread_not_found"


class ChatAccessDeniedError(BaseDomainError):
    """User does not have access to this chat thread."""
    CODE = "chat_access_denied"


class EmptyMessageError(BaseDomainError):
    """Message content cannot be empty."""
    CODE = "empty_message"