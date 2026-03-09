from typing import Optional

from redis.asyncio import Redis

from app.config import load_settings
from app.extensions.request_state_models import AuthContext
from app.utils.observability import get_logger

log = get_logger()


class RedisService:
    _redis: Redis = None
    _REFRESH_TOKEN_PREFIX = "refresh:"
    _OAUTH_STATE_PREFIX = "oauth_state:"
    _OAUTH_STATE_TTL = 600  # 10 minutes

    @classmethod
    async def init(cls):
        """Initialize Redis connection pool."""
        config = load_settings()
        cls._redis = Redis(
            host=config.redis.host,
            port=config.redis.port,
            decode_responses=True,
            max_connections=20
        )
        try:
            if await cls._redis.ping():
                log.debug("redis.connected")
        except Exception as e:
            log.fatal("redis.connection_error", error=str(e))
            raise e

    @classmethod
    async def close(cls):
        """Close Redis connection."""
        if cls._redis:
            await cls._redis.close()
            log.debug("redis.closed")

    # --- Refresh Tokens ---

    @classmethod
    async def store_refresh_token(
        cls, token: str, user_id: str, session_id: str
    ) -> None:
        """Store refresh token with session data."""
        config = load_settings()
        key = f"{cls._REFRESH_TOKEN_PREFIX}{token}"
        await cls._redis.hset(key, mapping={"user_id": user_id, "session_id": session_id})
        await cls._redis.expire(key, config.auth.refresh_ttl_sec)

    @classmethod
    async def get_refresh_token(cls, token: str) -> Optional[AuthContext]:
        """Get refresh token data."""
        key = f"{cls._REFRESH_TOKEN_PREFIX}{token}"
        data = await cls._redis.hgetall(key)
        if not data:
            return None
        return AuthContext(user_id=data["user_id"], session_id=data["session_id"])

    @classmethod
    async def delete_refresh_token(cls, token: str) -> None:
        """Delete refresh token."""
        key = f"{cls._REFRESH_TOKEN_PREFIX}{token}"
        await cls._redis.delete(key)

    # --- OAuth State ---

    @classmethod
    async def store_oauth_state(cls, state: str) -> None:
        """Store OAuth state for verification."""
        key = f"{cls._OAUTH_STATE_PREFIX}{state}"
        await cls._redis.set(key, "1", ex=cls._OAUTH_STATE_TTL)

    @classmethod
    async def verify_oauth_state(cls, state: str) -> bool:
        """Verify and delete OAuth state (one-time use)."""
        key = f"{cls._OAUTH_STATE_PREFIX}{state}"
        result = await cls._redis.delete(key)
        return result > 0

    # --- Pub/Sub ---

    @classmethod
    async def publish(cls, channel: str, message: str) -> int:
        """Publish message to channel."""
        return await cls._redis.publish(channel, message)

    @classmethod
    async def subscribe(cls, channel: str):
        """Subscribe to channel. Returns PubSub object."""
        pubsub = cls._redis.pubsub()
        await pubsub.subscribe(channel)
        return pubsub

    @classmethod
    async def unsubscribe(cls, pubsub, channel: str) -> None:
        """Unsubscribe from channel."""
        await pubsub.unsubscribe(channel)
        await pubsub.close()
