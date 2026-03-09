"""Shopping Assistant schema

Revision ID: 003_shopping_assistant
Revises: 002_add_chats
Create Date: 2026-01-24
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from geoalchemy2 import Geography


revision: str = "003_shopping_assistant"
down_revision: Union[str, None] = "002_add_chats"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Enable PostGIS extension (required for Geography type)
    op.execute("CREATE EXTENSION IF NOT EXISTS postgis")

    # ========== STORES ==========
    op.create_table(
        "store_chains",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("name", sa.String(100), nullable=False, unique=True),
    )

    op.create_table(
        "store_locations",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("chain_id", sa.String(36), sa.ForeignKey("store_chains.id", ondelete="CASCADE"), nullable=False),
        sa.Column("name", sa.String(255), nullable=True),
        sa.Column("address", sa.String(500), nullable=True),
        sa.Column("city", sa.String(100), nullable=True),
        sa.Column("geom", Geography(geometry_type="POINT", srid=4326), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default="true"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_store_locations_chain_id", "store_locations", ["chain_id"])

    # ========== PRODUCTS ==========
    op.create_table(
        "products",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("canonical_name", sa.String(500), nullable=False),
        sa.Column("category_code", sa.Integer(), nullable=True),
        sa.Column("category_name", sa.String(255), nullable=True),
        sa.Column("brand", sa.String(255), nullable=True),
        sa.Column("attributes", sa.JSON(), nullable=False, server_default="{}"),
        sa.Column("image_url", sa.Text(), nullable=True),
        sa.Column("image_source", sa.String(100), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_products_canonical_name", "products", ["canonical_name"])

    op.create_table(
        "product_eans",
        sa.Column("ean", sa.String(20), primary_key=True),
        sa.Column("product_id", sa.String(36), sa.ForeignKey("products.id", ondelete="CASCADE"), nullable=False),
        sa.Column("kind", sa.String(20), nullable=False, server_default="primary"),
        sa.Column("source", sa.String(50), nullable=False, server_default="store_csv"),
    )
    op.create_index("ix_product_eans_product_id", "product_eans", ["product_id"])

    op.create_table(
        "mvp_product_whitelist",
        sa.Column("product_id", sa.String(36), sa.ForeignKey("products.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("enabled", sa.Boolean(), nullable=False, server_default="true"),
        sa.Column("note", sa.String(500), nullable=True),
    )

    op.create_table(
        "product_popularity",
        sa.Column("product_id", sa.String(36), sa.ForeignKey("products.id", ondelete="CASCADE"), primary_key=True),
        sa.Column("score", sa.Float(), nullable=False, server_default="0"),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
    )

    # ========== PRICING (CSV IMPORT) ==========
    # SKU привязан к СЕТИ (chain), а не к конкретному магазину
    op.create_table(
        "store_skus",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("chain_id", sa.String(36), sa.ForeignKey("store_chains.id", ondelete="CASCADE"), nullable=False),
        sa.Column("barcode", sa.String(20), nullable=False),
        sa.Column("raw_name", sa.String(500), nullable=False),
        sa.Column("raw_brand", sa.String(255), nullable=True),
        sa.Column("unit", sa.String(50), nullable=True),
        sa.Column("product_id", sa.String(36), sa.ForeignKey("products.id", ondelete="SET NULL"), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default="true"),
        sa.UniqueConstraint("chain_id", "barcode", name="uq_store_sku_chain_barcode"),
    )
    op.create_index("ix_store_skus_chain_id", "store_skus", ["chain_id"])
    op.create_index("ix_store_skus_product_id", "store_skus", ["product_id"])

    # Прайс-лист привязан к СЕТИ (chain), а не к конкретному магазину
    op.create_table(
        "price_list_batches",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("chain_id", sa.String(36), sa.ForeignKey("store_chains.id", ondelete="CASCADE"), nullable=False),
        sa.Column("price_list_date", sa.Date(), nullable=False),
        sa.Column("imported_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("source_file", sa.String(255), nullable=True),
        sa.UniqueConstraint("chain_id", "price_list_date", name="uq_batch_chain_date"),
    )

    op.create_table(
        "price_offers",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("batch_id", sa.String(36), sa.ForeignKey("price_list_batches.id", ondelete="CASCADE"), nullable=False),
        sa.Column("store_sku_id", sa.String(36), sa.ForeignKey("store_skus.id", ondelete="CASCADE"), nullable=False),
        sa.Column("regular_price", sa.Numeric(10, 2), nullable=True),
        sa.Column("unit_price", sa.Numeric(10, 2), nullable=True),
        sa.Column("discount_price", sa.Numeric(10, 2), nullable=True),
        sa.Column("discount_from", sa.Date(), nullable=True),
        sa.Column("discount_to", sa.Date(), nullable=True),
        sa.Column("vat_rate", sa.Integer(), nullable=True),
    )
    op.create_index("ix_price_offers_sku_batch", "price_offers", ["store_sku_id", "batch_id"])
    op.create_index("ix_price_offers_batch_id", "price_offers", ["batch_id"])

    # ========== AI CHAT THREADS ==========
    op.create_table(
        "chat_threads",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("title", sa.String(255), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("last_message_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_chat_threads_user_id", "chat_threads", ["user_id"])

    op.create_table(
        "chat_messages",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("thread_id", sa.String(36), sa.ForeignKey("chat_threads.id", ondelete="CASCADE"), nullable=False),
        sa.Column("role", sa.String(20), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("meta", sa.JSON(), nullable=True),
    )
    op.create_index("ix_chat_messages_thread_id", "chat_messages", ["thread_id"])

    # ========== SHOPPING LISTS ==========
    op.create_table(
        "shopping_lists",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("thread_id", sa.String(36), sa.ForeignKey("chat_threads.id", ondelete="SET NULL"), nullable=True),
        sa.Column("title", sa.String(255), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_shopping_lists_user_id", "shopping_lists", ["user_id"])

    op.create_table(
        "shopping_list_items",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("list_id", sa.String(36), sa.ForeignKey("shopping_lists.id", ondelete="CASCADE"), nullable=False),
        sa.Column("product_id", sa.String(36), sa.ForeignKey("products.id", ondelete="SET NULL"), nullable=True),
        sa.Column("raw_text", sa.String(500), nullable=True),
        sa.Column("quantity", sa.Numeric(10, 3), nullable=True),
        sa.Column("unit", sa.String(50), nullable=True),
        sa.Column("checked", sa.Boolean(), nullable=False, server_default="false"),
        sa.Column("position", sa.Integer(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("selected_store_sku_id", sa.String(36), sa.ForeignKey("store_skus.id", ondelete="SET NULL"), nullable=True),
        sa.Column("selected_price_offer_id", sa.String(36), sa.ForeignKey("price_offers.id", ondelete="SET NULL"), nullable=True),
        sa.Column("selection_meta", sa.JSON(), nullable=True),
    )
    op.create_index("ix_shopping_list_items_list_id", "shopping_list_items", ["list_id"])
    op.create_index("ix_shopping_list_items_product_id", "shopping_list_items", ["product_id"])
    op.create_index("ix_shopping_list_items_selected_sku", "shopping_list_items", ["selected_store_sku_id"])

    # ========== SHOPPING PLANS ==========
    op.create_table(
        "shopping_plans",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("list_id", sa.String(36), sa.ForeignKey("shopping_lists.id", ondelete="CASCADE"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column("user_lat", sa.Float(), nullable=True),
        sa.Column("user_lon", sa.Float(), nullable=True),
        sa.Column("strategy", sa.String(50), nullable=True),
        sa.Column("summary", sa.JSON(), nullable=True),
    )
    op.create_index("ix_shopping_plans_list_id", "shopping_plans", ["list_id"])

    op.create_table(
        "shopping_plan_stores",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("plan_id", sa.String(36), sa.ForeignKey("shopping_plans.id", ondelete="CASCADE"), nullable=False),
        sa.Column("chain_id", sa.String(36), sa.ForeignKey("store_chains.id", ondelete="SET NULL"), nullable=True),
        sa.Column("store_location_id", sa.String(36), sa.ForeignKey("store_locations.id", ondelete="CASCADE"), nullable=False),
        sa.Column("rank", sa.Integer(), nullable=False),
        sa.Column("distance_m", sa.Integer(), nullable=True),
        sa.Column("notes", sa.JSON(), nullable=True),
    )
    op.create_index("ix_shopping_plan_stores_plan_id", "shopping_plan_stores", ["plan_id"])


def downgrade() -> None:
    op.drop_index("ix_shopping_plan_stores_plan_id", table_name="shopping_plan_stores")
    op.drop_table("shopping_plan_stores")

    op.drop_index("ix_shopping_plans_list_id", table_name="shopping_plans")
    op.drop_table("shopping_plans")

    op.drop_index("ix_shopping_list_items_selected_sku", table_name="shopping_list_items")
    op.drop_index("ix_shopping_list_items_product_id", table_name="shopping_list_items")
    op.drop_index("ix_shopping_list_items_list_id", table_name="shopping_list_items")
    op.drop_table("shopping_list_items")

    op.drop_index("ix_shopping_lists_user_id", table_name="shopping_lists")
    op.drop_table("shopping_lists")

    op.drop_index("ix_chat_messages_thread_id", table_name="chat_messages")
    op.drop_table("chat_messages")

    op.drop_index("ix_chat_threads_user_id", table_name="chat_threads")
    op.drop_table("chat_threads")

    op.drop_index("ix_price_offers_batch_id", table_name="price_offers")
    op.drop_index("ix_price_offers_sku_batch", table_name="price_offers")
    op.drop_table("price_offers")

    op.drop_table("price_list_batches")

    op.drop_index("ix_store_skus_product_id", table_name="store_skus")
    op.drop_index("ix_store_skus_chain_id", table_name="store_skus")
    op.drop_table("store_skus")

    op.drop_table("product_popularity")
    op.drop_table("mvp_product_whitelist")

    op.drop_index("ix_product_eans_product_id", table_name="product_eans")
    op.drop_table("product_eans")

    op.drop_index("ix_products_canonical_name", table_name="products")
    op.drop_table("products")

    op.drop_index("ix_store_locations_chain_id", table_name="store_locations")
    op.drop_table("store_locations")

    op.drop_table("store_chains")
