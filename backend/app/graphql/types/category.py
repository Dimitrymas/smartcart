from __future__ import annotations

import strawberry
from datetime import datetime
from typing import Optional, TYPE_CHECKING

if TYPE_CHECKING:
    from app.models.category import Category


@strawberry.type(description="Product category")
class CategoryType:
    id: str = strawberry.field(description="Category UUID")
    code: int = strawberry.field(description="Category code (from CSV import)")
    name: str = strawberry.field(description="Category name")
    depth: int = strawberry.field(description="Nesting level (0=root, 1=subcategory)")
    parent_id: Optional[str] = strawberry.field(description="Parent category ID")
    created_at: datetime = strawberry.field(description="Creation date")

    @classmethod
    def from_model(cls, category: Category) -> CategoryType:
        return cls(
            id=category.id,
            code=category.code,
            name=category.name,
            depth=category.depth,
            parent_id=category.parent_id,
            created_at=category.created_at,
        )


@strawberry.type(description="Category tree node with children")
class CategoryTreeNode:
    id: str = strawberry.field(description="Category UUID")
    code: int = strawberry.field(description="Category code")
    name: str = strawberry.field(description="Category name")
    depth: int = strawberry.field(description="Nesting level")
    children: list[CategoryTreeNode] = strawberry.field(
        description="Subcategories", default_factory=list
    )


@strawberry.type(description="Category with breadcrumb navigation")
class CategoryWithBreadcrumbs:
    category: CategoryType = strawberry.field(description="Current category")
    breadcrumbs: list[CategoryType] = strawberry.field(
        description="Ancestors from root to parent"
    )
