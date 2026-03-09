from contextlib import asynccontextmanager
from typing import AsyncGenerator
from uuid import uuid4

from sqlalchemy import NullPool, text
from sqlalchemy.ext.asyncio import async_sessionmaker, AsyncEngine, AsyncSession, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from .observability import get_logger
from ..config import load_settings

log = get_logger()


class Base(DeclarativeBase):
    """Base class for all models."""
    pass


class Database:
    _engine: AsyncEngine = None
    _SessionLocal: async_sessionmaker = None

    @classmethod
    async def init(cls):
        """
        Initialize database engine and session factory.
        Supports two pool modes via DB_POOL_MODE:
        - "transaction" - for PgBouncer/Odyssey in transaction mode
        - "session" - for direct connection or session mode pooler
        """
        if cls._engine is None:
            config = load_settings()
            if config.db.pool_mode == "transaction":
                cls._engine = create_async_engine(
                    config.db.async_dsn,
                    echo=config.db.echo,
                    poolclass=NullPool,
                    connect_args={
                        "prepared_statement_cache_size": 0,
                        "statement_cache_size": 0,
                        "prepared_statement_name_func": lambda: f"__asyncpg_{uuid4()}__",
                    },
                )
                log.info("database.init", pool_mode="transaction")
            else:
                cls._engine = create_async_engine(
                    config.db.async_dsn,
                    echo=config.db.echo,
                    pool_size=20,
                    max_overflow=10,
                    pool_timeout=10,
                    pool_use_lifo=True,
                )
                log.info("database.init", pool_mode="session")

            cls._SessionLocal = async_sessionmaker(
                bind=cls._engine,
                class_=AsyncSession,
                expire_on_commit=False,
            )

    @classmethod
    @asynccontextmanager
    async def get_session(cls) -> AsyncGenerator[AsyncSession, None]:
        if cls._SessionLocal is None:
            raise RuntimeError("Database is not initialized. Call Database.init() first.")

        async with cls._SessionLocal() as session:
            log.debug("session_created")
            async with session.begin():
                yield session

    @classmethod
    async def close(cls):
        if cls._engine:
            await cls._engine.dispose()

    @classmethod
    async def test_connection(cls) -> bool:
        """Test database connection."""
        try:
            async with cls.get_session() as session:
                await session.execute(text("SELECT 1"))
            log.info("database_connection_successful")
            return True
        except Exception as e:
            log.fatal("database_connection_failed", error=str(e))
            return False
