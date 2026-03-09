"use client";

import { useTranslation } from "react-i18next";
import type { ListProductFragment } from "@/shared/api/graphql";
import { MinusIcon, PlusIcon, CheckIcon, Trash2Icon } from "lucide-react";
import { cn } from "@/shared/utils/cx";

interface CartItemRowProps {
    item: ListProductFragment;
    shopId: string;
    isReplacement?: boolean;
    onReplace?: () => void;
    onDelete?: () => void;
    onChangeCount?: (listProductId: string, delta: number) => void;
    onToggleTaken?: (listProductId: string, currentIsTaken: boolean) => void;
}

export function CartItemRow({
    item,
    shopId,
    isReplacement = false,
    onReplace,
    onDelete,
    onChangeCount,
    onToggleTaken,
}: CartItemRowProps) {
    const { t } = useTranslation("shopping");
    const { product, count, isTaken } = item;

    // Get price from the shop
    const shopPrice = product.prices.find((p) => p.shopId === shopId);
    const price = shopPrice?.price ?? product.price;
    const total = price * count;

    // For crossed out price (use product base price as original)
    const originalPrice = product.price;

    return (
        <div className="flex gap-2 py-3">
            {/* Product image */}
            <div className="w-[86px] h-[86px] rounded-xl bg-shopping-placeholder flex-shrink-0 overflow-hidden">
                <img
                    src={product.image || "/img.png"}
                    alt={product.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        e.currentTarget.src = "/img.png";
                    }}
                />
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col gap-2 min-w-0">
                {/* Title and checkbox row */}
                <div className="flex gap-2 items-start">
                    <div className="flex-1 min-w-0">
                        {/* Title (max 2 lines) */}
                        <p
                            className={cn(
                                "text-[12px] font-semibold leading-tight line-clamp-2",
                                isTaken
                                    ? "text-shopping-text-muted line-through"
                                    : "text-shopping-text"
                            )}
                        >
                            {product.title}
                        </p>
                        {/* Weight/unit */}
                        {product.unit && (
                            <p className="text-[12px] text-shopping-text-muted mt-0.5">
                                {product.unit}
                            </p>
                        )}
                    </div>

                    {/* Checkbox on right */}
                    {!isReplacement && onToggleTaken && (
                        <button
                            onClick={() => onToggleTaken(item.id, isTaken)}
                            className={cn(
                                "w-5 h-5 rounded border flex items-center justify-center flex-shrink-0",
                                isTaken
                                    ? "bg-brand-600 border-brand-600"
                                    : "border-gray-300 bg-white"
                            )}
                        >
                            {isTaken && <CheckIcon className="w-3 h-3 text-white" />}
                        </button>
                    )}
                </div>

                {/* Controls and price row */}
                <div className="flex items-center justify-between">
                    {isReplacement ? (
                        /* Replace and Delete buttons for replacement items */
                        <div className="flex items-center gap-2">
                            <button
                                onClick={onReplace}
                                className="h-8 px-4 rounded-full border border-gray-200 bg-white text-[12px] font-medium text-shopping-text"
                            >
                                {t("replace")}
                            </button>
                            <button
                                onClick={onDelete}
                                className="h-8 w-8 rounded-full border border-gray-200 bg-white flex items-center justify-center"
                            >
                                <Trash2Icon className="w-4 h-4 text-shopping-text-muted" />
                            </button>
                        </div>
                    ) : (
                        /* Quantity controls */
                        <div className="flex items-center gap-1 h-8 px-3 rounded-full bg-gray-100">
                            <button
                                onClick={() => onChangeCount?.(item.id, -1)}
                                className="w-4 h-4 flex items-center justify-center"
                            >
                                <MinusIcon className="w-4 h-4 text-shopping-text" />
                            </button>
                            <span className="text-[14px] font-semibold text-shopping-text min-w-[28px] text-center">
                                {count}
                            </span>
                            <button
                                onClick={() => onChangeCount?.(item.id, 1)}
                                className="w-4 h-4 flex items-center justify-center"
                            >
                                <PlusIcon className="w-4 h-4 text-shopping-text" />
                            </button>
                        </div>
                    )}

                    {/* Price */}
                    <div className="flex items-center gap-1">
                        {/* Crossed out original price (only show if different) */}
                        {originalPrice !== price && (
                            <span className="text-[14px] font-semibold text-shopping-text-muted relative">
                                <span className="relative">
                                    {originalPrice}
                                    <span className="absolute left-0 right-0 top-1/2 h-px bg-shopping-text -rotate-6" />
                                </span>
                            </span>
                        )}
                        {/* Current price */}
                        <span
                            className={cn(
                                "text-[14px] font-semibold",
                                isTaken ? "text-shopping-text-muted" : "text-shopping-text"
                            )}
                        >
                            {total} RSD
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
