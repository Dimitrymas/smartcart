from datetime import datetime, UTC
from typing import Optional, Any
from uuid import uuid4

from geoalchemy2 import Geography
from sqlalchemy import String, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.utils.database import Base


class StoreChain(Base):
    """Store chain (e.g., Lidl, Maxi, Idea)."""

    __tablename__ = "store_chains"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)

    # Relationships
    locations: Mapped[list["StoreLocation"]] = relationship(
        "StoreLocation", back_populates="chain", cascade="all, delete-orphan"
    )


class StoreLocation(Base):
    """Physical store location with coordinates."""

    __tablename__ = "store_locations"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    chain_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("store_chains.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    address: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    city: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    geom: Mapped[Optional[Any]] = mapped_column(
        Geography(geometry_type="POINT", srid=4326), nullable=True
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(UTC), nullable=False
    )

    # Relationships
    chain: Mapped["StoreChain"] = relationship("StoreChain", back_populates="locations")
