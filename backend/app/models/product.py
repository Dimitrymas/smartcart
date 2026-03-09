from datetime import datetime, UTC
from typing import Optional, TYPE_CHECKING
from uuid import uuid4

from sqlalchemy import String, DateTime, ForeignKey, Boolean, Integer, Text, Float
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.utils.database import Base

if TYPE_CHECKING:
    from app.models.category import Category


class Product(Base):
    """Canonical product in our catalog."""

    __tablename__ = "products"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    canonical_name: Mapped[str] = mapped_column(String(500), nullable=False, index=True)
    category_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("categories.id", ondelete="SET NULL"), nullable=True, index=True
    )
    brand: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    attributes: Mapped[dict] = mapped_column(JSONB, default=dict, nullable=False)
    image_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    image_source: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(UTC), nullable=False
    )

    # Relationships
    category: Mapped[Optional["Category"]] = relationship(
        "Category", back_populates="products"
    )
    eans: Mapped[list["ProductEan"]] = relationship(
        "ProductEan", back_populates="product", cascade="all, delete-orphan"
    )
    whitelist_entry: Mapped[Optional["MvpProductWhitelist"]] = relationship(
        "MvpProductWhitelist", back_populates="product", uselist=False
    )
    popularity: Mapped[Optional["ProductPopularity"]] = relationship(
        "ProductPopularity", back_populates="product", uselist=False
    )


class ProductEan(Base):
    """EAN barcode linked to a product."""

    __tablename__ = "product_eans"

    ean: Mapped[str] = mapped_column(String(20), primary_key=True)
    product_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="CASCADE"), nullable=False, index=True
    )
    kind: Mapped[str] = mapped_column(
        String(20), default="primary", nullable=False
    )  # primary | alias | sestrinski
    source: Mapped[str] = mapped_column(
        String(50), default="store_csv", nullable=False
    )

    # Relationships
    product: Mapped["Product"] = relationship("Product", back_populates="eans")


class MvpProductWhitelist(Base):
    """Whitelist of products available in MVP (verified products with images)."""

    __tablename__ = "mvp_product_whitelist"

    product_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="CASCADE"), primary_key=True
    )
    enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    note: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)

    # Relationships
    product: Mapped["Product"] = relationship("Product", back_populates="whitelist_entry")


class ProductPopularity(Base):
    """Product popularity score for ranking."""

    __tablename__ = "product_popularity"

    product_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="CASCADE"), primary_key=True
    )
    score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    updated_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    # Relationships
    product: Mapped["Product"] = relationship("Product", back_populates="popularity")


class ProductLike(Base):
    """User's liked products for personalization."""

    __tablename__ = "product_likes"

    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    product_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="CASCADE"), primary_key=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(UTC), nullable=False
    )
