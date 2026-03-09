"use client";

import { useState, useRef, useCallback } from "react";
import type { ShopListFragment, ListProductFragment } from "@/shared/api/graphql";
import { CartItemRow } from "./CartItemRow";
import { StoreIcon } from "./StoreIcon";
import { MoreVerticalIcon, GripVerticalIcon } from "lucide-react";
import { cn } from "@/shared/utils/cx";

interface CartStoreGroupProps {
    shopList: ShopListFragment;
    showHeader?: boolean;
    showTotal?: boolean;
    isEditMode?: boolean;
    selectedProductId?: string | null;
    onChangeCount?: (listProductId: string, delta: number) => void;
    onToggleTaken?: (listProductId: string, currentIsTaken: boolean) => void;
    onProductSelect?: (product: ListProductFragment, shopList: ShopListFragment) => void;
    onShopSelect?: (shopList: ShopListFragment) => void;
    onDragStart?: (product: ListProductFragment, shopList: ShopListFragment) => void;
    onDrop?: (shopList: ShopListFragment) => void;
}

export function CartStoreGroup({
    shopList,
    showHeader = true,
    showTotal = true,
    isEditMode = false,
    selectedProductId,
    onChangeCount,
    onToggleTaken,
    onProductSelect,
    onShopSelect,
    onDragStart,
    onDrop,
}: CartStoreGroupProps) {
    const { shopId, name, items } = shopList;
    const [isDragOver, setIsDragOver] = useState(false);
    const touchStartPos = useRef<{ x: number; y: number } | null>(null);
    const isTouchMove = useRef(false);

    // Calculate total price for this shop
    const totalPrice = items.reduce((sum, item) => {
        const shopPrice = item.product.prices.find((p) => p.shopId === shopId);
        const price = shopPrice?.price ?? item.product.price;
        return sum + price * item.count;
    }, 0);

    const handleShopClick = () => {
        if (isEditMode && selectedProductId && onShopSelect) {
            onShopSelect(shopList);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        if (!isEditMode) return;
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = () => {
        setIsDragOver(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        if (isEditMode && onDrop) {
            onDrop(shopList);
        }
    };

    const handleItemDragStart = (e: React.DragEvent, item: ListProductFragment) => {
        if (!isEditMode) return;
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", item.id);
        if (onDragStart) {
            onDragStart(item, shopList);
        }
    };

    // Touch event handlers for mobile
    const handleTouchStart = useCallback(
        (e: React.TouchEvent, item: ListProductFragment) => {
            if (!isEditMode) return;
            const touch = e.touches[0];
            touchStartPos.current = { x: touch.clientX, y: touch.clientY };
            isTouchMove.current = false;
        },
        [isEditMode]
    );

    const handleTouchMove = useCallback(() => {
        isTouchMove.current = true;
    }, []);

    const handleTouchEnd = useCallback(
        (e: React.TouchEvent, item: ListProductFragment) => {
            if (!isEditMode) return;

            // If it was a tap (not a scroll), select the item
            if (!isTouchMove.current && onProductSelect) {
                e.preventDefault();
                onProductSelect(item, shopList);
            }

            touchStartPos.current = null;
            isTouchMove.current = false;
        },
        [isEditMode, onProductSelect, shopList]
    );

    const handleShopTouchEnd = useCallback(
        (e: React.TouchEvent) => {
            if (!isEditMode || !selectedProductId) return;

            // If there's a selected product and we tap on a shop, trigger move
            if (!isTouchMove.current && onShopSelect) {
                e.preventDefault();
                e.stopPropagation();
                onShopSelect(shopList);
            }
        },
        [isEditMode, selectedProductId, onShopSelect, shopList]
    );

    return (
        <div
            className={cn(
                "bg-white rounded-2xl p-3 transition-all",
                isEditMode &&
                    selectedProductId &&
                    "cursor-pointer hover:ring-2 hover:ring-brand-300",
                isEditMode && selectedProductId && "ring-1 ring-brand-200",
                isDragOver && "ring-2 ring-brand-500 bg-brand-50"
            )}
            onClick={handleShopClick}
            onTouchEnd={handleShopTouchEnd}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            {/* Header */}
            {showHeader && (
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1">
                        {/* Store logo */}
                        <div className="w-8 h-8 rounded overflow-hidden">
                            <StoreIcon storeName={name} className="w-full h-full object-cover" />
                        </div>
                        {/* Store name */}
                        <span className="text-[16px] font-medium text-shopping-text">{name}</span>
                    </div>
                    {/* Menu button - hide in edit mode */}
                    {!isEditMode && (
                        <button className="w-8 h-8 flex items-center justify-center">
                            <MoreVerticalIcon className="w-4 h-4 text-shopping-text-muted" />
                        </button>
                    )}
                </div>
            )}

            {/* Items */}
            <div className="divide-y divide-gray-100">
                {items.map((item) => (
                    <div
                        key={item.id}
                        draggable={isEditMode}
                        onDragStart={(e) => handleItemDragStart(e, item)}
                        onTouchStart={(e) => handleTouchStart(e, item)}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={(e) => handleTouchEnd(e, item)}
                        className={cn(
                            "flex items-start gap-2",
                            isEditMode && "cursor-grab active:cursor-grabbing select-none",
                            selectedProductId === item.id && "bg-brand-50 -mx-3 px-3 rounded-lg"
                        )}
                        onClick={(e) => {
                            if (isEditMode && onProductSelect) {
                                e.stopPropagation();
                                onProductSelect(item, shopList);
                            }
                        }}
                    >
                        {/* Drag handle in edit mode */}
                        {isEditMode && (
                            <div className="flex items-center justify-center py-3">
                                <GripVerticalIcon className="w-4 h-4 text-shopping-text-muted" />
                            </div>
                        )}
                        <div className={cn("flex-1", isEditMode && "pointer-events-none")}>
                            <CartItemRow
                                item={item}
                                shopId={shopId}
                                onChangeCount={isEditMode ? undefined : onChangeCount}
                                onToggleTaken={isEditMode ? undefined : onToggleTaken}
                            />
                        </div>
                    </div>
                ))}
            </div>

            {/* Total - right aligned, muted color */}
            {showTotal && !isEditMode && (
                <div className="pt-3 text-right">
                    <span className="text-[24px] font-medium text-shopping-text-muted">
                        {Math.round(totalPrice)} RSD
                    </span>
                </div>
            )}
        </div>
    );
}
