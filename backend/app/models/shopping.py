from datetime import datetime, UTC
from decimal import Decimal
from typing import Optional
from uuid import uuid4

from sqlalchemy import String, DateTime, ForeignKey, Boolean, Integer, Float, Numeric
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.utils.database import Base


class ShoppingList(Base):
    """Shopping list (cart) created by user, possibly from a chat thread."""

    __tablename__ = "shopping_lists"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    user_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True
    )
    thread_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("chat_threads.id", ondelete="SET NULL"), nullable=True
    )
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(UTC), nullable=False
    )

    # Relationships
    user: Mapped["User"] = relationship("User")
    thread: Mapped[Optional["ChatThread"]] = relationship(
        "ChatThread", back_populates="shopping_lists"
    )
    items: Mapped[list["ShoppingListItem"]] = relationship(
        "ShoppingListItem", back_populates="shopping_list", cascade="all, delete-orphan",
        order_by="ShoppingListItem.position"
    )
    plans: Mapped[list["ShoppingPlan"]] = relationship(
        "ShoppingPlan", back_populates="shopping_list", cascade="all, delete-orphan"
    )


class ShoppingListItem(Base):
    """Item in a shopping list (linked to product or raw text)."""

    __tablename__ = "shopping_list_items"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    list_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("shopping_lists.id", ondelete="CASCADE"), nullable=False, index=True
    )
    product_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("products.id", ondelete="SET NULL"), nullable=True, index=True
    )
    raw_text: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    quantity: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 3), nullable=True)
    unit: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    checked: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    position: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(UTC), nullable=False
    )

    # User's selected store/price
    selected_store_sku_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("store_skus.id", ondelete="SET NULL"), nullable=True, index=True
    )
    selected_price_offer_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("price_offers.id", ondelete="SET NULL"), nullable=True
    )
    selection_meta: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True)

    # Relationships
    shopping_list: Mapped["ShoppingList"] = relationship("ShoppingList", back_populates="items")
    product: Mapped[Optional["Product"]] = relationship("Product")
    selected_store_sku: Mapped[Optional["StoreSku"]] = relationship("StoreSku")
    selected_price_offer: Mapped[Optional["PriceOffer"]] = relationship("PriceOffer")


class ShoppingPlan(Base):
    """Plan for shopping trip (strategy + user location)."""

    __tablename__ = "shopping_plans"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    list_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("shopping_lists.id", ondelete="CASCADE"), nullable=False, index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(UTC), nullable=False
    )
    user_lat: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    user_lon: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    strategy: Mapped[Optional[str]] = mapped_column(
        String(50), nullable=True
    )  # cheap | close | one_store
    summary: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True)

    # Relationships
    shopping_list: Mapped["ShoppingList"] = relationship("ShoppingList", back_populates="plans")
    stores: Mapped[list["ShoppingPlanStore"]] = relationship(
        "ShoppingPlanStore", back_populates="plan", cascade="all, delete-orphan",
        order_by="ShoppingPlanStore.rank"
    )


class ShoppingPlanStore(Base):
    """Store in a shopping plan (ranked by distance/price)."""

    __tablename__ = "shopping_plan_stores"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid4())
    )
    plan_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("shopping_plans.id", ondelete="CASCADE"), nullable=False, index=True
    )
    chain_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("store_chains.id", ondelete="SET NULL"), nullable=True
    )
    store_location_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("store_locations.id", ondelete="CASCADE"), nullable=False
    )
    rank: Mapped[int] = mapped_column(Integer, nullable=False)
    distance_m: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    notes: Mapped[Optional[dict]] = mapped_column(JSONB, nullable=True)

    # Relationships
    plan: Mapped["ShoppingPlan"] = relationship("ShoppingPlan", back_populates="stores")
    chain: Mapped[Optional["StoreChain"]] = relationship("StoreChain")
    store_location: Mapped["StoreLocation"] = relationship("StoreLocation")


# Import for type hints
from app.models.user import User
from app.models.chat_thread import ChatThread
from app.models.product import Product
from app.models.pricing import StoreSku, PriceOffer
from app.models.store import StoreChain, StoreLocation
