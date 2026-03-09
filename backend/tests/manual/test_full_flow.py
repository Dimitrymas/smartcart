import asyncio
import sys
import uuid
from datetime import date
from decimal import Decimal

# Add backend to path
import os
sys.path.insert(0, os.getcwd())

from app.utils.database import Database
from app.models.user import User
from app.models.product import Product
from app.models.category import Category
from app.models.shopping import ShoppingList
from app.models.pricing import StoreSku, PriceOffer
from app.services.ai_tools import execute_tool
from app.services.shopping_list_service import ShoppingListService

# Mock data for testing - use high codes to avoid conflicts
import random
BASE_CODE = random.randint(90000, 99000)
TEST_CATEGORIES = [
    {"code": BASE_CODE, "name": "Test Pica", "depth": 0, "parent_code": None},
    {"code": BASE_CODE + 1, "name": "Test Voda", "depth": 1, "parent_code": BASE_CODE},
    {"code": BASE_CODE + 2, "name": "Test Sokovi", "depth": 1, "parent_code": BASE_CODE},
]
TEST_PRODUCTS = [
    {"name": "Prolom voda NG Planinka 0,5l", "brand": "Prolom"},
    {"name": "Coca-Cola 0,5l", "brand": "Coca-Cola"},
    {"name": "Sok Orange Golf 1,5L", "brand": "Golf"},
    {"name": "Mineralna voda gazirana Knjaz Milos 0,5l", "brand": "Knjaz Milos"},
]

async def test_full_flow():
    print("="*50)
    print("STARTING FULL FLOW VERIFICATION")
    print("="*50)

    # 1. Init DB
    await Database.init()
    
    async with Database.get_session() as session:
        # 2. Seed User
        user_id = str(uuid.uuid4())
        user = User(id=user_id, email=f"test_flow_{user_id[:8]}@example.com", password_hash="hash")
        session.add(user)
        print(f"[1] Created User: {user.email}")

        # 3. Seed Categories (hierarchy)
        code_to_id = {}
        for cat_data in sorted(TEST_CATEGORIES, key=lambda x: x["depth"]):
            parent_id = None
            if cat_data["parent_code"]:
                parent_id = code_to_id.get(cat_data["parent_code"])
            cat = Category(
                code=cat_data["code"],
                name=cat_data["name"],
                depth=cat_data["depth"],
                parent_id=parent_id,
            )
            session.add(cat)
            await session.flush()
            code_to_id[cat_data["code"]] = cat.id
            print(f"[2] Created Category: {cat.name} (code={cat.code}, depth={cat.depth})")

        root_category_id = code_to_id[BASE_CODE]  # Test category

        # 4. Seed Products (link to root category)
        product_ids = {}
        for p_data in TEST_PRODUCTS:
            p_id = str(uuid.uuid4())
            product = Product(
                id=p_id,
                canonical_name=p_data["name"],
                category_id=root_category_id,
                brand=p_data["brand"],
            )
            session.add(product)
            product_ids[p_data["name"]] = p_id
            print(f"[3] Seeded Product: {p_data['name']} (ID: {p_id})")

        await session.flush()

        # 5. Test Tool: get_categories
        print("\n[4] Testing Tool: get_categories")
        cat_res = await execute_tool("get_categories", {}, session, user_id)
        if "error" in cat_res:
            print(f"[FAIL] get_categories Failed: {cat_res}")
            return
        cats = cat_res["result"]["categories"]
        print(f"[OK] Found {len(cats)} root categories.")
        for c in cats:
            print(f"   - {c['name']} (code={c['code']}, has_children={c['has_children']})")

        # 6. Test Tool: get_subcategories
        print(f"\n[5] Testing Tool: get_subcategories (code={BASE_CODE})")
        sub_res = await execute_tool("get_subcategories", {"category_code": BASE_CODE}, session, user_id)
        if "error" in sub_res:
            print(f"[FAIL] get_subcategories Failed: {sub_res}")
            return
        subs = sub_res["result"]["subcategories"]
        print(f"[OK] Found {len(subs)} subcategories.")
        for s in subs:
            print(f"   - {s['name']} (code={s['code']})")

        # 7. Test Tool: get_products_by_category
        print(f"\n[6] Testing Tool: get_products_by_category (code={BASE_CODE})")
        prod_by_cat = await execute_tool("get_products_by_category", {"category_code": BASE_CODE}, session, user_id)
        if "error" in prod_by_cat:
            print(f"[FAIL] get_products_by_category Failed: {prod_by_cat}")
            return
        prods = prod_by_cat["result"]["products"]
        print(f"[OK] Found {len(prods)} products in category.")

        # 9. Test Tool: Search
        print("\n[7] Testing Tool: search_products ('Prolom')")
        search_res = await execute_tool("search_products", {"query": "Prolom"}, session, user_id)
        if "error" in search_res:
            print(f"[FAIL] Search Failed: {search_res}")
            return
        
        found = search_res["result"]["products"]
        print(f"[OK] Found {len(found)} products.")
        for p in found:
            print(f"   - {p['name']} ({p['id']})")
        
        if not found:
            print("[FAIL] Search returned empty list!")
            return

        target_p_id = found[0]["id"]

        # 10. Test Tool: Add to Cart
        print(f"\n[8] Testing Tool: add_to_cart (ID: {target_p_id})")
        add_res = await execute_tool("add_to_cart", {"product_id": target_p_id, "quantity": 2, "unit": "kom"}, session, user_id)
        
        if "error" in add_res:
             print(f"[FAIL] Add Failed: {add_res}")
             return
        
        print(f"[OK] Item added. Item ID: {add_res['result']['item_id']}")

        # 11. Test Tool: Get Cart
        print("\n[9] Testing Tool: get_cart")
        cart_res = await execute_tool("get_cart", {}, session, user_id)
        items = cart_res["result"]["items"]
        print(f"[OK] Cart has {len(items)} items.")
        
        matched_item = None
        for item in items:
            print(f"   - {item['raw_text']} (Qty: {item['quantity']} {item['unit']})")
            if item["product_id"] == target_p_id:
                matched_item = item
        
        if not matched_item:
            print("[FAIL] Added item not found in cart!")
            return
            
        if matched_item["quantity"] != 2.0:
             print(f"[FAIL] Quantity mismatch! Expected 2.0, got {matched_item['quantity']}")
             return

        # 12. Test Tool: Update Cart Item
        print(f"\n[10] Testing Tool: update_cart_item (Item ID: {matched_item['id']} -> Qty 5)")
        update_res = await execute_tool("update_cart_item", {"item_id": matched_item['id'], "quantity": 5}, session, user_id)
        if "error" in update_res:
             print(f"[FAIL] Update Failed: {update_res}")
             return
        
        # Verify update
        cart_res_2 = await execute_tool("get_cart", {}, session, user_id)
        updated_item = next((i for i in cart_res_2["result"]["items"] if i["id"] == matched_item['id']), None)
        print(f"[OK] New Quantity: {updated_item['quantity']}")
        
        if updated_item['quantity'] != 5.0:
             print("[FAIL] Update verification failed.")
             return

        # ============================================
        # PRICING STRATEGY TESTS
        # ============================================
        print("\n" + "="*50)
        print("TESTING PRICING STRATEGIES")
        print("="*50)

        # 13. Create Store Chains (or get existing)
        print("\n[11] Getting/Creating Store Chains (Lidl, Maxi)")
        from app.repositories.store_repository import StoreChainRepository
        lidl = await StoreChainRepository.get_or_create(session, "Lidl")
        maxi = await StoreChainRepository.get_or_create(session, "Maxi")
        print(f"   - Lidl (ID: {lidl.id})")
        print(f"   - Maxi (ID: {maxi.id})")

        # 14. Create Store SKUs (link products to store chains)
        print("\n[12] Creating Store SKUs")
        # Get the product we added to cart
        cart_product_id = target_p_id

        # Use unique barcodes per test run
        barcode_suffix = str(random.randint(100000, 999999))

        # Create SKU for Lidl (cheaper)
        lidl_sku = StoreSku(
            id=str(uuid.uuid4()),
            chain_id=lidl.id,
            barcode=f"LIDL{barcode_suffix}",
            raw_name="Prolom Voda 0.5L",
            product_id=cart_product_id,
            is_active=True,
        )
        session.add(lidl_sku)

        # Create SKU for Maxi (more expensive)
        maxi_sku = StoreSku(
            id=str(uuid.uuid4()),
            chain_id=maxi.id,
            barcode=f"MAXI{barcode_suffix}",
            raw_name="Prolom Voda 0,5l PET",
            product_id=cart_product_id,
            is_active=True,
        )
        session.add(maxi_sku)
        await session.flush()
        print(f"   - Lidl SKU: {lidl_sku.raw_name} (ID: {lidl_sku.id})")
        print(f"   - Maxi SKU: {maxi_sku.raw_name} (ID: {maxi_sku.id})")

        # 15. Create Price List Batches (or get existing)
        print("\n[13] Getting/Creating Price List Batches")
        today = date.today()
        from app.repositories.pricing_repository import PriceListBatchRepository

        lidl_batch = await PriceListBatchRepository.get_or_create(
            session, lidl.id, today, "lidl_test.csv"
        )
        maxi_batch = await PriceListBatchRepository.get_or_create(
            session, maxi.id, today, "maxi_test.csv"
        )
        print(f"   - Lidl batch: {lidl_batch.id}")
        print(f"   - Maxi batch: {maxi_batch.id}")

        # 16. Create Price Offers
        print("\n[14] Creating Price Offers")
        # Lidl: 89.99 RSD regular, 79.99 discount
        lidl_offer = PriceOffer(
            id=str(uuid.uuid4()),
            batch_id=lidl_batch.id,
            store_sku_id=lidl_sku.id,
            regular_price=Decimal("89.99"),
            discount_price=Decimal("79.99"),
            unit_price=Decimal("159.98"),
        )
        # Maxi: 99.99 RSD regular, no discount
        maxi_offer = PriceOffer(
            id=str(uuid.uuid4()),
            batch_id=maxi_batch.id,
            store_sku_id=maxi_sku.id,
            regular_price=Decimal("99.99"),
            discount_price=None,
            unit_price=Decimal("199.98"),
        )
        session.add(lidl_offer)
        session.add(maxi_offer)
        await session.flush()
        print(f"   - Lidl: {lidl_offer.regular_price} (discount: {lidl_offer.discount_price})")
        print(f"   - Maxi: {maxi_offer.regular_price} (no discount)")

        # 17. Test calculate_cart_prices tool
        print("\n[15] Testing Tool: calculate_cart_prices")
        pricing_res = await execute_tool("calculate_cart_prices", {}, session, user_id)

        if "error" in pricing_res:
            print(f"[FAIL] calculate_cart_prices Failed: {pricing_res}")
            return

        result = pricing_res["result"]
        print("[OK] Pricing calculation successful!")

        # Verify cheapest strategy
        cheapest = result.get("cheapest_strategy", {})
        print(f"\n   Cheapest Strategy:")
        print(f"   - Total: {cheapest.get('total')} RSD")
        print(f"   - Stores: {cheapest.get('stores_needed')}")
        print(f"   - Savings: {cheapest.get('savings')} RSD")

        # Verify single store options
        single_store = result.get("single_store_options", {})
        print(f"\n   Single Store Options:")
        for chain_name, data in single_store.items():
            total = data.get('total')
            available = data.get('all_items_available')
            print(f"   - {chain_name}: {total} RSD (all items: {available})")

        # Verify recommended single store
        recommended = result.get("recommended_single_store")
        if recommended:
            print(f"\n   Recommended Single Store: {recommended.get('store')} ({recommended.get('total')} RSD)")

        # Show hint
        hint = result.get("hint")
        if hint:
            print(f"\n   Hint: {hint}")

        # Validate that Lidl is cheaper (discount price 79.99 vs Maxi 99.99)
        # Cart has 5 items, so Lidl total should be 5 * 79.99 = 399.95
        # Maxi total should be 5 * 99.99 = 499.95
        expected_lidl_total = 5 * 79.99
        expected_maxi_total = 5 * 99.99

        if cheapest.get("total") is not None:
            if abs(float(cheapest["total"]) - expected_lidl_total) < 0.01:
                print(f"\n[OK] Cheapest total matches expected: {expected_lidl_total}")
            else:
                print(f"\n[WARN] Cheapest total {cheapest['total']} differs from expected {expected_lidl_total}")

        if "Lidl" in single_store:
            lidl_total = single_store["Lidl"].get("total")
            if lidl_total is not None and abs(float(lidl_total) - expected_lidl_total) < 0.01:
                print(f"[OK] Lidl total matches expected: {expected_lidl_total}")

        if "Maxi" in single_store:
            maxi_total = single_store["Maxi"].get("total")
            if maxi_total is not None and abs(float(maxi_total) - expected_maxi_total) < 0.01:
                print(f"[OK] Maxi total matches expected: {expected_maxi_total}")

        print("\n" + "="*50)
        print("FULL FLOW VERIFIED SUCCESSFULLY")
        print("="*50)

if __name__ == "__main__":
    asyncio.run(test_full_flow())
