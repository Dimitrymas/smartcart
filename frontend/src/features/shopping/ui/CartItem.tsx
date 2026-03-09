"use client";

import { Button } from "@/shared/components/ui/button";
import { useListStore } from "@/shared/store/list-store";
import type { CartItem as CartItemType } from "../types";
import { getMinPrice } from "../utils";
import { MinusIcon, PlusIcon, XIcon } from "lucide-react";

interface CartItemProps {
    item: CartItemType;
}

export function CartItem({ item }: CartItemProps) {
    const { updateQuantity, removeFromList } = useListStore();
    const { product, selectedShop, quantity } = item;

    // Get price from selected shop or min price
    const priceInfo = product.prices.find((p) => p.shop.id === selectedShop.id);
    const price = priceInfo?.price || getMinPrice(product);
    const total = price * quantity;

    return (
        <div className="flex items-center gap-3 py-3">
            {/* Image placeholder */}
            <div className="w-12 h-12 bg-muted rounded-md flex items-center justify-center flex-shrink-0">
                {product.image_url ? (
                    <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover rounded-md"
                    />
                ) : (
                    <span className="text-lg">{product.name.charAt(0)}</span>
                )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{product.name}</p>
                <p className="text-sm text-muted-foreground">{price} RSD</p>
            </div>

            {/* Quantity controls */}
            <div className="flex items-center gap-1">
                <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => updateQuantity(product.id, quantity - 1)}
                >
                    <MinusIcon className="w-3 h-3" />
                </Button>
                <span className="text-sm font-medium w-6 text-center">{quantity}</span>
                <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => updateQuantity(product.id, quantity + 1)}
                >
                    <PlusIcon className="w-3 h-3" />
                </Button>
            </div>

            {/* Total and remove */}
            <div className="flex items-center gap-2">
                <span className="text-sm font-bold w-20 text-right">{total} RSD</span>
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => removeFromList(product.id)}
                >
                    <XIcon className="w-4 h-4" />
                </Button>
            </div>
        </div>
    );
}
