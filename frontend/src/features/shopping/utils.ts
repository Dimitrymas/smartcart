import type { ProductType, ShopType } from "./types";
import type { ProductFragment } from "@/shared/api/graphql";

/**
 * Parse unit from product name
 * Looks for patterns like "1kg", "100g", "0.5l", "500ml" at the end of the name
 * Returns { name: cleanedName, unit: extractedUnit }
 */
export function parseUnitFromName(
    name: string,
    defaultUnit: string = "g"
): { name: string; unit: string } {
    // Regex to match quantity + unit at the end of the name
    // Matches: 1kg, 100g, 0.5l, 500ml, 1.5kg, etc.
    const unitRegex = /\s+(\d+(?:[.,]\d+)?)\s*(kg|g|l|ml|kom|kom\.|pcs|pc)\.?$/i;
    const match = name.match(unitRegex);

    if (match) {
        const quantity = match[1].replace(",", ".");
        const unit = match[2].toLowerCase();
        const cleanedName = name.replace(unitRegex, "").trim();

        // Format unit nicely
        const formattedUnit = `${quantity}${unit}`;
        return { name: cleanedName, unit: formattedUnit };
    }

    // No unit found in name - return default
    return { name: name.trim(), unit: defaultUnit };
}

/**
 * Get the minimum available price for a product across all shops
 */
export function getMinPrice(product: ProductType): number {
    const availablePrices = product.prices.filter((p) => p.available);
    if (availablePrices.length === 0) return 0;
    return Math.min(...availablePrices.map((p) => p.price));
}

/**
 * Get the shop with the cheapest price for a product
 */
export function getCheapestShop(product: ProductType): ShopType | null {
    const availablePrices = product.prices.filter((p) => p.available);
    if (availablePrices.length === 0) return null;

    const cheapest = availablePrices.reduce((min, p) => (p.price < min.price ? p : min));
    return cheapest.shop;
}

/**
 * Get the price of a product in a specific shop
 */
export function getPriceInShop(product: ProductType, shopId: string): number | null {
    const priceInfo = product.prices.find((p) => p.shop.id === shopId);
    if (!priceInfo || !priceInfo.available) return null;
    return priceInfo.price;
}

/**
 * Check if a product is available in a specific shop
 */
export function isAvailableInShop(product: ProductType, shopId: string): boolean {
    const priceInfo = product.prices.find((p) => p.shop.id === shopId);
    return priceInfo?.available ?? false;
}

/**
 * Map GraphQL ProductFragment to local ProductType
 */
export function mapGraphQLProductToLocal(product: ProductFragment): ProductType {
    return {
        id: product.id,
        name: product.title,
        unit: product.unit || "kom",
        image_url: product.image || null,
        isLiked: product.isLiked,
        prices: product.prices.map((p) => ({
            shop: {
                id: p.shopId,
                name: p.shopName,
                logo_url: null,
            },
            price: p.price,
            available: true,
        })),
    };
}
