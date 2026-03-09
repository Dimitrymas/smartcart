#!/usr/bin/env python3
"""
Seed script for test data.

Usage:
    python -m scripts.seed.main              # Seed test data
    python -m scripts.seed.main --clean      # Clean and recreate test data
"""
import argparse
import asyncio
import sys
from pathlib import Path

from sqlalchemy import text

# Add backend to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from app.models.user import User
from app.models.category import Category
from app.utils.database import Database

from .data import SEED_USERS, SEED_CATEGORIES
from scripts.seed.products_json import seed_products_from_json
from app.repositories.store_repository import StoreChainRepository, StoreLocationRepository


# Password hash for 'T3$tT3$t' (bcrypt)
TEST_PASSWORD_HASH = "$2b$12$5B4AW9mtylFBdQ0gHDXgiu3JTXAkbGxe9/tQlWBls8NcQCVujT0qe"


async def check_existing_seed_data(session) -> bool:
    """Check if seed data already exists."""
    # Check categories
    categories = await session.execute(
        text("SELECT id FROM categories LIMIT 1")
    )
    if categories.scalar_one_or_none() is not None:
        return True

    # Check seed users
    users = await session.execute(
        text("SELECT id FROM users WHERE id LIKE 'seed-user-%' LIMIT 1")
    )
    return users.scalar_one_or_none() is not None


async def clean_seed_data(session):
    """Remove all seed data (in reverse order of dependencies).

    Order matters due to FK constraints - delete children before parents.
    """
    print("Cleaning existing seed data...")

    # Delete seed users
    await session.execute(
        text("DELETE FROM users WHERE id LIKE 'seed-user-%'")
    )
    
    # Delete products (cascade should handle SKUs and Prices, but let's be safe if needed)
    # Actually products clean might be needed if they were seeded.
    await session.execute(text("DELETE FROM products"))

    # Delete categories (children first via depth desc)
    await session.execute(
        text("DELETE FROM categories")
    )

    print("  Seed data cleaned.")


async def seed_users(session):
    """Create test users.

    Extend this function to create profiles and other related entities.
    """
    total = len(SEED_USERS)
    print(f"Creating users... (0/{total})")

    for i, data in enumerate(SEED_USERS, 1):
        user = User(
            id=data["id"],
            email=data["email"],
            password_hash=TEST_PASSWORD_HASH,
        )
        session.add(user)
        print(f"  [{i}/{total}] Created user: {data['email']}")

    await session.flush()
    print(f"  ✅ Total: {total} users created.")


async def seed_categories(session):
    """Create categories with hierarchy."""
    print("Creating categories...")

    # Build code -> id mapping for parent references
    code_to_id: dict[int, str] = {}

    # Sort by depth to ensure parents are created first
    sorted_cats = sorted(SEED_CATEGORIES, key=lambda x: x["depth"])

    for data in sorted_cats:
        parent_id = None
        if data["parent_code"] is not None:
            parent_id = code_to_id.get(data["parent_code"])

        category = Category(
            code=data["code"],
            name=data["name"],
            parent_id=parent_id,
            depth=data["depth"],
        )
        session.add(category)
        await session.flush()

        code_to_id[data["code"]] = category.id

    depth_0 = len([c for c in SEED_CATEGORIES if c["depth"] == 0])
    depth_1 = len([c for c in SEED_CATEGORIES if c["depth"] == 1])
    depth_2 = len([c for c in SEED_CATEGORIES if c["depth"] == 2])
    print(f"  Created: {depth_0} categories, {depth_1} subcategories, {depth_2} sub-subcategories")
    print(f"  Total: {len(SEED_CATEGORIES)} categories.")


async def seed_stores(session):
    """Seed initial store locations for testing."""
    print("Creating stores...")

    # Ensure chains exist
    chains = ["Maxi", "Idea", "Lidl", "Shop&Go", "Univerexport"]

    created_chains = {}
    for name in chains:
        chain = await StoreChainRepository.get_or_create(session, name)
        created_chains[name] = chain

    # Store Locations (Belgrade center approx)
    stores_data = [
        # Maxi
        {"chain": "Maxi", "name": "Maxi London", "address": "Kralja Milana 10", "lat": 44.8087, "lon": 20.4633},
        {"chain": "Maxi", "name": "Maxi Cvetni Trg", "address": "Njegoseva 1", "lat": 44.8054, "lon": 20.4660},

        # Idea
        {"chain": "Idea", "name": "Idea London", "address": "Kralja Milana 28", "lat": 44.8070, "lon": 20.4640},

        # Lidl
        {"chain": "Lidl", "name": "Lidl Centar", "address": "Bulevar Despota Stefana", "lat": 44.8170, "lon": 20.4700},

        # Shop&Go
        {"chain": "Shop&Go", "name": "Shop&Go Kosovska", "address": "Kosovska 10", "lat": 44.8115, "lon": 20.4650},

        # Univerexport
        {"chain": "Univerexport", "name": "Univerexport Centar", "address": "Trg Republike 5", "lat": 44.8160, "lon": 20.4600},
    ]

    from app.utils.geo import make_point

    created_count = 0
    skipped_count = 0

    for s in stores_data:
        chain_obj = created_chains.get(s["chain"])
        if not chain_obj:
            continue

        # Check if already exists
        existing = await StoreLocationRepository.get_by_name_and_chain(
            session, s["name"], chain_obj.id
        )
        if existing:
            skipped_count += 1
            continue

        wkt = make_point(s["lat"], s["lon"])
        await StoreLocationRepository.create(
            session,
            chain_id=chain_obj.id,
            name=s["name"],
            address=s["address"],
            city="Belgrade",
            geom_wkt=wkt
        )
        created_count += 1

    print(f"  Created {created_count} store locations, skipped {skipped_count} existing.")


async def main(clean: bool = False):
    """Main seeding function."""
    print("=" * 50)
    print("SEED DATA SCRIPT")
    print("=" * 50)

    # 1. Initialize database
    print("\n[1/2] Initializing database...")
    await Database.init()

    async with Database.get_session() as session:
        # 2. Check/clean existing data
        print("\n[2/2] Creating seed data...")
        if await check_existing_seed_data(session):
            if clean:
                await clean_seed_data(session)
            else:
                print("  Seed data already exists. Use --clean to recreate.")
                print("=" * 50)
                return

        # 3. Create categories and users (in main session)
        await seed_categories(session)
        await seed_users(session)
        await seed_stores(session)
    
    # 4. Seed products (uses its own sessions for error isolation)
    await seed_products_from_json()

    # Verify
    print("\nVerifying...")
    async with Database.get_session() as session:
        categories_count = (await session.execute(
            text("SELECT COUNT(*) FROM categories")
        )).scalar()
        users_count = (await session.execute(
            text("SELECT COUNT(*) FROM users WHERE id LIKE 'seed-user-%'")
        )).scalar()
        products_count = (await session.execute(
             text("SELECT COUNT(*) FROM products")
        )).scalar()

        print(f"  Categories: {categories_count}")
        print(f"  Users: {users_count}")
        print(f"  Products: {products_count}")

    print("\n" + "=" * 50)
    print("SEED COMPLETED SUCCESSFULLY!")
    print("=" * 50)


def cli():
    """CLI entry point."""
    parser = argparse.ArgumentParser(description="Seed database with test data")
    parser.add_argument(
        "--clean",
        action="store_true",
        help="Clean existing test seed data before creating new",
    )
    args = parser.parse_args()

    asyncio.run(main(clean=args.clean))


if __name__ == "__main__":
    cli()
