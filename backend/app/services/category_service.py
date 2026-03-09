from sqlalchemy.ext.asyncio import AsyncSession

from app.extensions.errors.category import CategoryNotFoundError
from app.models.category import Category
from app.repositories.category_repository import CategoryRepository
from app.utils.observability import get_logger

log = get_logger()


class CategoryService:
    """Service for category business logic."""

    @staticmethod
    async def get_tree(session: AsyncSession) -> list[Category]:
        """
        Get category tree starting from roots.

        Returns:
            List of root categories (children can be loaded separately)
        """
        return await CategoryRepository.get_root_categories(session)

    @staticmethod
    async def get_by_id(session: AsyncSession, category_id: str) -> Category:
        """
        Get category by ID.

        Args:
            session: Database session
            category_id: Category UUID

        Returns:
            Category instance

        Raises:
            CategoryNotFoundError: If category doesn't exist
        """
        category = await CategoryRepository.get_by_id(session, category_id)
        if not category:
            raise CategoryNotFoundError()
        return category

    @staticmethod
    async def get_with_breadcrumbs(
        session: AsyncSession, category_id: str
    ) -> tuple[Category, list[Category]]:
        """
        Get category with its ancestors for breadcrumb navigation.

        Args:
            session: Database session
            category_id: Category UUID

        Returns:
            Tuple of (category, ancestors_list)

        Raises:
            CategoryNotFoundError: If category doesn't exist
        """
        category = await CategoryRepository.get_by_id(session, category_id)
        if not category:
            raise CategoryNotFoundError()

        ancestors: list[Category] = []
        if category.parent_id:
            parent = await CategoryRepository.get_by_id(session, category.parent_id)
            if parent:
                ancestors.append(parent)

        return category, ancestors

    @staticmethod
    async def get_children(session: AsyncSession, parent_id: str) -> list[Category]:
        """
        Get subcategories of a category.

        Args:
            session: Database session
            parent_id: Parent category UUID

        Returns:
            List of child categories
        """
        return await CategoryRepository.get_children(session, parent_id)

    @staticmethod
    async def get_all_flat(session: AsyncSession) -> list[Category]:
        """
        Get all categories as flat list.

        Returns:
            All categories ordered by depth and name
        """
        return await CategoryRepository.get_all(session)
