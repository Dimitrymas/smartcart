from datetime import datetime, date, UTC
from decimal import Decimal
from typing import Optional
from uuid import uuid4

from sqlalchemy import String, DateTime, ForeignKey, Boolean, Integer, Date, Numeric, UniqueConstraint, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.utils.database import Base


class StoreSku(Base):
    """Product SKU as it appears in a store chain (raw data from CSV)."""

    __tablename__ = "store_skus"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    chain_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("store_chains.id", ondelete="CASCADE"), nullable=False
    )
    barcode: Mapped[str] = mapped_column(String(20), nullable=False)
    raw_name: Mapped[str] = mapped_column(String(500), nullable=False)
    raw_brand: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    unit: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    product_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="SET NULL"), nullable=True, index=True
    )
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    __table_args__ = (
        UniqueConstraint("chain_id", "barcode", name="uq_store_sku_chain_barcode"),
        Index("ix_store_skus_chain_id", "chain_id"),
    )

    # Relationships
    chain: Mapped["StoreChain"] = relationship("StoreChain")
    product: Mapped[Optional["Product"]] = relationship("Product")
    price_offers: Mapped[list["PriceOffer"]] = relationship(
        "PriceOffer", back_populates="store_sku", cascade="all, delete-orphan"
    )


class PriceListBatch(Base):
    """A batch of price data imported from CSV (one per chain per date)."""

    __tablename__ = "price_list_batches"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    chain_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("store_chains.id", ondelete="CASCADE"), nullable=False
    )
    price_list_date: Mapped[date] = mapped_column(Date, nullable=False)
    imported_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(UTC), nullable=False
    )
    source_file: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)

    __table_args__ = (
        UniqueConstraint("chain_id", "price_list_date", name="uq_batch_chain_date"),
    )

    # Relationships
    chain: Mapped["StoreChain"] = relationship("StoreChain")
    price_offers: Mapped[list["PriceOffer"]] = relationship(
        "PriceOffer", back_populates="batch", cascade="all, delete-orphan"
    )


class PriceOffer(Base):
    """Price for a SKU in a specific batch (regular + discount)."""

    __tablename__ = "price_offers"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    batch_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("price_list_batches.id", ondelete="CASCADE"), nullable=False
    )
    store_sku_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("store_skus.id", ondelete="CASCADE"), nullable=False
    )
    regular_price: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(10, 2), nullable=True
    )
    unit_price: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(10, 2), nullable=True
    )
    discount_price: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(10, 2), nullable=True
    )
    discount_from: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    discount_to: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    vat_rate: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)

    __table_args__ = (
        Index("ix_price_offers_sku_batch", "store_sku_id", "batch_id"),
        Index("ix_price_offers_batch_id", "batch_id"),
    )

    # Relationships
    batch: Mapped["PriceListBatch"] = relationship("PriceListBatch", back_populates="price_offers")
    store_sku: Mapped["StoreSku"] = relationship("StoreSku", back_populates="price_offers")


# Import for type hints
from app.models.store import StoreChain
from app.models.product import Product
