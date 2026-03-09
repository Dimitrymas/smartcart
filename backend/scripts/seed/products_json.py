import json
from datetime import datetime
from pathlib import Path
from decimal import Decimal

from sqlalchemy import select, and_
from app.models.category import Category
from app.models.product import Product, ProductEan
from app.models.pricing import StoreSku, PriceListBatch, PriceOffer
from app.repositories.store_repository import StoreChainRepository
from app.utils.database import Database

# Path to the merged JSON file
JSON_FILE_PATH = Path(__file__).parent / "data" / "final_products_complete.json"

# Batch size for commits
BATCH_SIZE = 25


async def seed_products_from_json():
    """Seed products, SKUs, and prices from standardized JSON file.
    
    Uses batch processing with separate sessions to handle errors gracefully.
    Called from main seeder AFTER categories and users are committed.
    """
    if not JSON_FILE_PATH.exists():
        print(f"❌ JSON file not found: {JSON_FILE_PATH}")
        return

    print(f"Loading products from: {JSON_FILE_PATH}")
    
    with open(JSON_FILE_PATH, "r", encoding="utf-8") as f:
        products_data = json.load(f)
        
    total = len(products_data)
    print(f"Found {total} items to process.")
    
    # Load categories map from DB
    async with Database.get_session() as session:
        categories = (await session.execute(select(Category))).scalars().all()
        cat_map = {c.code: c.id for c in categories}
    
    today = datetime.now().date()
    count = 0
    skipped = 0
    errors = 0

    print(f"Seeding products... (0/{total}) 0%")

    # Process in batches using fresh sessions
    batch_start = 0
    while batch_start < total:
        batch_end = min(batch_start + BATCH_SIZE, total)
        batch = products_data[batch_start:batch_end]

        try:
            async with Database.get_session() as batch_session:
                chains = {}
                for item in batch:
                    try:
                        processed = await _process_product_item(batch_session, item, cat_map, chains, today)
                        if processed:
                            count += 1
                        else:
                            skipped += 1
                    except Exception as e:
                        err_name = item.get('canonical_name', '?')[:30]
                        print(f"❌ {err_name} - {type(e).__name__}")
                        errors += 1
                        raise  # Abort this batch
        except Exception:
            # Batch failed, try items one by one
            for item in batch:
                try:
                    async with Database.get_session() as single_session:
                        chains = {}
                        processed = await _process_product_item(single_session, item, cat_map, chains, today)
                        if processed:
                            count += 1
                        else:
                            skipped += 1
                except Exception as e:
                    err_name = item.get('canonical_name', '?')[:30]
                    print(f"❌ {err_name} - {e}")
                    errors += 1

        batch_start = batch_end
        pct = int((batch_end / total) * 100)
        print(f"  [{batch_end}/{total}] {pct}%")

    print(f"✅ Finished seeding products. Total: {count}, Skipped (zero price): {skipped}, Errors: {errors}")


async def _process_product_item(session, item: dict, cat_map: dict, chains: dict, today) -> bool:
    """Process a single product item from JSON.

    Returns:
        True if item was processed, False if skipped (zero price)
    """
    # Extract data
    canonical_name = item["canonical_name"]
    brand = item.get("brand")
    cat_code = item["category_code"]
    ean = item["ean"]

    sku_data = item["store_sku_data"]
    chain_name = sku_data["chain_name"]
    raw_name = sku_data["raw_name"]
    regular_price = sku_data["regular_price"]
    discount_price = sku_data["discount_price"]
    unit = sku_data["unit"]

    # Skip items with zero or no price
    effective_price = discount_price if discount_price else regular_price
    if not effective_price or float(effective_price) <= 0:
        return False

    # 1. Resolve Chain
    if chain_name not in chains:
        chains[chain_name] = await StoreChainRepository.get_or_create(session, chain_name)
    chain = chains[chain_name]
    
    # 2. Resolve Category
    category_id = cat_map.get(cat_code)
    
    # 3. Resolve Product (by EAN first, then by canonical name + brand)
    ean_res = await session.execute(
        select(ProductEan).where(ProductEan.ean == ean)
    )
    product_ean = ean_res.scalar_one_or_none()
    
    product_id = None
    
    if product_ean:
        product_id = product_ean.product_id
    else:
        # Try to find by Canonical Name + Brand
        prod_res = await session.execute(
            select(Product).where(
                and_(
                    Product.canonical_name == canonical_name,
                    Product.brand == brand
                )
            )
        )
        existing_product = prod_res.scalar_one_or_none()
        
        if existing_product:
            product_id = existing_product.id
            new_ean = ProductEan(ean=ean, product_id=product_id)
            session.add(new_ean)
        else:
            # Create New Product
            product = Product(
                canonical_name=canonical_name,
                brand=brand,
                category_id=category_id,
                attributes={"unit": unit} if unit else {}
            )
            session.add(product)
            await session.flush()
            product_id = product.id
            
            # Create EAN link
            new_ean = ProductEan(ean=ean, product_id=product_id)
            session.add(new_ean)

    # 4. Resolve StoreSku
    sku_res = await session.execute(
        select(StoreSku).where(
            and_(StoreSku.chain_id == chain.id, StoreSku.barcode == ean)
        )
    )
    sku = sku_res.scalar_one_or_none()
    
    if not sku:
        sku = StoreSku(
            chain_id=chain.id,
            barcode=ean,
            raw_name=raw_name,
            raw_brand=brand,
            unit=unit,
            product_id=product_id
        )
        session.add(sku)
        await session.flush()
    elif sku and not sku.product_id and product_id:
        # Fix: Existing SKU missing product_id link
        sku.product_id = product_id
        await session.flush()
    
    # 5. Resolve PriceListBatch
    batch_res = await session.execute(
        select(PriceListBatch).where(
            and_(
                PriceListBatch.chain_id == chain.id,
                PriceListBatch.price_list_date == today
            )
        )
    )
    batch = batch_res.scalar_one_or_none()
    
    if not batch:
        batch = PriceListBatch(
            chain_id=chain.id,
            price_list_date=today,
            source_file="ai_merged_seed"
        )
        session.add(batch)
        await session.flush()
    
    # 6. Create PriceOffer (check idempotency)
    offer_res = await session.execute(
        select(PriceOffer).where(
            and_(
                PriceOffer.store_sku_id == sku.id,
                PriceOffer.batch_id == batch.id
            )
        )
    )
    if not offer_res.scalar_one_or_none():
        offer = PriceOffer(
            batch_id=batch.id,
            store_sku_id=sku.id,
            regular_price=Decimal(str(regular_price)) if regular_price is not None else None,
            discount_price=Decimal(str(discount_price)) if discount_price is not None else None,
            unit_price=None,
            vat_rate=20
        )
        session.add(offer)

    return True
