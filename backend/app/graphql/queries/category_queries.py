from typing import Optional

import strawberry
from strawberry.types import Info

from app.graphql.context.context import GQLContext
from app.graphql.types.category import CategoryType, CategoryTreeNode, CategoryWithBreadcrumbs
from app.repositories.category_repository import CategoryRepository
from app.services.category_service import CategoryService
from app.utils.database import Database


@strawberry.type
class CategoryQueries:
    @strawberry.field(description="Get all root categories")
    async def categories(self, info: Info[GQLContext, None]) -> list[CategoryType]:
        """Get list of root categories (depth=0)."""
        async with Database.get_session() as session:
            categories = await CategoryService.get_tree(session)
            return [CategoryType.from_model(c) for c in categories]

    @strawberry.field(description="Get category by ID")
    async def category(
        self, info: Info[GQLContext, None], id: str
    ) -> Optional[CategoryType]:
        """Get single category by UUID."""
        async with Database.get_session() as session:
            category = await CategoryRepository.get_by_id(session, id)
            if not category:
                return None
            return CategoryType.from_model(category)

    @strawberry.field(description="Get category with breadcrumbs")
    async def category_with_breadcrumbs(
        self, info: Info[GQLContext, None], id: str
    ) -> Optional[CategoryWithBreadcrumbs]:
        """Get category with ancestors for breadcrumb navigation."""
        async with Database.get_session() as session:
            category = await CategoryRepository.get_by_id(session, id)
            if not category:
                return None

            category, ancestors = await CategoryService.get_with_breadcrumbs(session, id)
            return CategoryWithBreadcrumbs(
                category=CategoryType.from_model(category),
                breadcrumbs=[CategoryType.from_model(a) for a in ancestors],
            )

    @strawberry.field(description="Get subcategories of a category")
    async def category_children(
        self, info: Info[GQLContext, None], parent_id: str
    ) -> list[CategoryType]:
        """Get direct children of a category."""
        async with Database.get_session() as session:
            children = await CategoryService.get_children(session, parent_id)
            return [CategoryType.from_model(c) for c in children]

    @strawberry.field(description="Get full category tree")
    async def category_tree(self, info: Info[GQLContext, None]) -> list[CategoryTreeNode]:
        """
        Get full category tree with nested children.
        Note: Loads all categories, use with caution for large catalogs.
        """
        async with Database.get_session() as session:
            all_categories = await CategoryService.get_all_flat(session)

            # Build tree in memory
            by_id: dict[str, CategoryTreeNode] = {}
            roots: list[CategoryTreeNode] = []

            # First pass: create all nodes
            for cat in all_categories:
                node = CategoryTreeNode(
                    id=cat.id,
                    code=cat.code,
                    name=cat.name,
                    depth=cat.depth,
                    children=[],
                )
                by_id[cat.id] = node

            # Second pass: link children to parents
            for cat in all_categories:
                node = by_id[cat.id]
                if cat.parent_id and cat.parent_id in by_id:
                    by_id[cat.parent_id].children.append(node)
                else:
                    roots.append(node)

            return roots
