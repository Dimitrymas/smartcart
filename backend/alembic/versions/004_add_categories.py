"""Add categories table and normalize products

Revision ID: 004_add_categories
Revises: 003_shopping_assistant
Create Date: 2026-01-24
"""
from typing import Sequence, Union
from uuid import uuid4

from alembic import op
import sqlalchemy as sa


revision: str = "004_add_categories"
down_revision: Union[str, None] = "003_shopping_assistant"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Create categories table
    op.create_table(
        "categories",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("code", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("parent_id", sa.String(36), sa.ForeignKey("categories.id", ondelete="SET NULL"), nullable=True),
        sa.Column("depth", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_categories_code", "categories", ["code"], unique=True)
    op.create_index("ix_categories_parent_id", "categories", ["parent_id"])

    # 2. Add category_id to products
    op.add_column("products", sa.Column("category_id", sa.String(36), nullable=True))
    op.create_foreign_key(
        "fk_products_category_id",
        "products", "categories",
        ["category_id"], ["id"],
        ondelete="SET NULL"
    )
    op.create_index("ix_products_category_id", "products", ["category_id"])

    # 3. Migrate data: extract unique categories from products
    connection = op.get_bind()

    result = connection.execute(sa.text("""
        SELECT DISTINCT category_code, category_name
        FROM products
        WHERE category_code IS NOT NULL
        ORDER BY category_code
    """))

    for row in result:
        cat_id = str(uuid4())
        code = row.category_code
        name = row.category_name or f"Category {code}"

        connection.execute(sa.text("""
            INSERT INTO categories (id, code, name, depth, sort_order)
            VALUES (:id, :code, :name, 0, :sort_order)
        """), {"id": cat_id, "code": code, "name": name, "sort_order": code})

    # 4. Update products.category_id
    connection.execute(sa.text("""
        UPDATE products p
        SET category_id = c.id
        FROM categories c
        WHERE p.category_code = c.code
    """))

    # 5. Drop old columns
    op.drop_column("products", "category_code")
    op.drop_column("products", "category_name")


def downgrade() -> None:
    op.add_column("products", sa.Column("category_code", sa.Integer(), nullable=True))
    op.add_column("products", sa.Column("category_name", sa.String(255), nullable=True))

    connection = op.get_bind()
    connection.execute(sa.text("""
        UPDATE products p
        SET category_code = c.code, category_name = c.name
        FROM categories c
        WHERE p.category_id = c.id
    """))

    op.drop_index("ix_products_category_id", table_name="products")
    op.drop_constraint("fk_products_category_id", "products", type_="foreignkey")
    op.drop_column("products", "category_id")

    op.drop_index("ix_categories_parent_id", table_name="categories")
    op.drop_index("ix_categories_code", table_name="categories")
    op.drop_table("categories")
