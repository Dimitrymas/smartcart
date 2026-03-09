"use client";

import type { ProductType } from "../types";
import { ProductCard } from "./ProductCard";
import { getMinPrice } from "../utils";

interface ProductCarouselProps {
    title: string;
    emoji?: string;
    products: ProductType[];
}

export function ProductCarousel({ title, products }: ProductCarouselProps) {
    // Find the cheapest product to mark with badge
    const sortedProducts = [...products].sort((a, b) => getMinPrice(a) - getMinPrice(b));
    const cheapestId = sortedProducts[0]?.id;

    return (
        <div className="flex flex-col gap-4">
            {/* Title - simple text style matching Figma */}
            <h3 className="text-[24px] font-medium text-shopping-text leading-none">{title}</h3>

            {/* Horizontal scrollable carousel */}
            <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
                {products.map((product) => (
                    <ProductCard
                        key={product.id}
                        product={product}
                        isCheapest={product.id === cheapestId}
                    />
                ))}
            </div>
        </div>
    );
}
