"use client";

import { useState, useMemo } from "react";
import { useMutation } from "@apollo/client/react";
import { useListStore } from "@/shared/store/list-store";
import {
    AddProductInListDocument,
    ChangeProductIsLikedDocument,
    ChangeProductCountInListDocument,
} from "@/shared/api/graphql";
import type { ProductType } from "../types";
import { getMinPrice, getCheapestShop, parseUnitFromName } from "../utils";
import { PlusIcon, MinusIcon, HeartIcon } from "lucide-react";
import { cn } from "@/shared/utils/cx";
import { StoreIcon } from "./StoreIcon";

interface ProductCardProps {
    product: ProductType;
    isCheapest?: boolean;
}

export function ProductCard({ product, isCheapest }: ProductCardProps) {
    const {
        addToList,
        updateQuantity,
        getQuantity,
        isInList,
        currentChatId,
        setListProductId,
        getListProductId,
    } = useListStore();
    const [isLiked, setIsLiked] = useState(product.isLiked ?? false);
    const [isAdding, setIsAdding] = useState(false);

    const [addProductMutation] = useMutation(AddProductInListDocument);
    const [toggleLikeMutation] = useMutation(ChangeProductIsLikedDocument);
    const [changeCountMutation] = useMutation(ChangeProductCountInListDocument);

    const quantity = getQuantity(product.id);
    const inList = isInList(product.id);
    const minPrice = getMinPrice(product);
    const cheapestShop = getCheapestShop(product);

    // Parse unit from name if not provided
    const { name: displayName, unit: displayUnit } = useMemo(() => {
        if (product.unit && product.unit !== "kom") {
            return { name: product.name, unit: product.unit };
        }
        return parseUnitFromName(product.name, "g");
    }, [product.name, product.unit]);

    const handleAdd = async () => {
        if (isAdding) return;

        // Optimistic update to local store
        addToList(product);

        // Call GraphQL mutation if we have a chatId
        if (currentChatId) {
            setIsAdding(true);
            try {
                const { data } = await addProductMutation({
                    variables: {
                        chatId: currentChatId,
                        productId: product.id,
                    },
                });
                // Store the listProductId for future updates
                const listItem = data?.addProductInList?.total?.find(
                    (item: { productId: string; id: string }) => item.productId === product.id
                );
                if (listItem?.id) {
                    setListProductId(product.id, listItem.id);
                }
            } catch (error) {
                console.error("Failed to add product to list:", error);
            } finally {
                setIsAdding(false);
            }
        }
    };

    const handleIncrement = async (e: React.MouseEvent) => {
        e.stopPropagation();
        // Optimistic update
        updateQuantity(product.id, quantity + 1);

        // Call mutation
        const listProductId = getListProductId(product.id);
        if (listProductId) {
            try {
                await changeCountMutation({
                    variables: { listProductId, delta: 1 },
                });
            } catch (error) {
                console.error("Failed to increment:", error);
                // Revert on error
                updateQuantity(product.id, quantity);
            }
        }
    };

    const handleDecrement = async (e: React.MouseEvent) => {
        e.stopPropagation();
        // Optimistic update
        updateQuantity(product.id, quantity - 1);

        // Call mutation
        const listProductId = getListProductId(product.id);
        if (listProductId) {
            try {
                await changeCountMutation({
                    variables: { listProductId, delta: -1 },
                });
            } catch (error) {
                console.error("Failed to decrement:", error);
                // Revert on error
                updateQuantity(product.id, quantity);
            }
        }
    };

    const handleToggleLike = async (e: React.MouseEvent) => {
        e.stopPropagation();
        const newLikedState = !isLiked;

        // Optimistic update
        setIsLiked(newLikedState);

        try {
            await toggleLikeMutation({
                variables: {
                    productId: product.id,
                    isLiked: newLikedState,
                },
            });
        } catch (error) {
            console.error("Failed to toggle like:", error);
            // Revert on error
            setIsLiked(!newLikedState);
        }
    };

    return (
        <div className="w-[144px] flex-shrink-0 flex flex-col gap-3">
            {/* Image container with badges and overlays */}
            <div className="h-[144px] w-full rounded-[20px] bg-shopping-placeholder overflow-hidden relative">
                {/* Product image */}
                <img
                    src={product.image_url || "/img.png"}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        e.currentTarget.src = "/img.png";
                    }}
                />

                {/* Badge: cheapest */}
                {isCheapest && (
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-xl text-[12px] font-medium bg-[#ebff71] text-[#4f5152]">
                        cheapest
                    </div>
                )}

                {/* Heart icon with background */}
                <button
                    onClick={handleToggleLike}
                    className="absolute top-2 right-2 bg-[rgba(166,166,166,0.1)] p-2 rounded-full"
                >
                    <HeartIcon
                        className={cn(
                            "w-4 h-4 transition-colors",
                            isLiked ? "fill-brand-600 text-brand-600" : "text-brand-300"
                        )}
                    />
                </button>

                {/* Store logos stacked in bottom-right */}
                {product.prices.length > 0 && (
                    <div className="absolute bottom-2 right-2 flex items-center h-[13px] pr-1">
                        {product.prices.length === 1 && (
                            <span className="text-[10px] font-medium text-brand-600 mr-1">
                                only
                            </span>
                        )}
                        {product.prices.slice(0, 3).map((priceInfo, index) => (
                            <div
                                key={priceInfo.shop.id}
                                className="w-[13px] h-[13px] rounded-full bg-white overflow-hidden"
                                style={{
                                    marginRight:
                                        index < Math.min(product.prices.length, 3) - 1 ? "-4px" : 0,
                                }}
                            >
                                <StoreIcon
                                    storeName={priceInfo.shop.name}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        ))}
                    </div>
                )}

                {/* Darkened overlay with quantity when in list */}
                {inList && (
                    <div className="absolute inset-0 bg-[rgba(79,81,82,0.4)] rounded-[20px] flex items-center justify-center">
                        <span className="text-white text-[42px] font-semibold">{quantity}</span>
                    </div>
                )}
            </div>

            {/* Title block - fixed height for consistency */}
            <div className="flex flex-col text-[12px] font-semibold w-full h-[52px]">
                <div className="text-shopping-text w-full flex-1">
                    <p className="line-clamp-2 leading-tight">{displayName}</p>
                </div>
                <p className="text-shopping-text-muted">{displayUnit}</p>
            </div>

            {/* Button - single pill for both states */}
            {!inList ? (
                // Not in list: gray background, "price +"
                <button
                    onClick={handleAdd}
                    className="flex items-center justify-center gap-1 h-8 px-3 rounded-full bg-[#f0f2f4] w-fit"
                >
                    <span className="text-[14px] font-semibold text-brand-600">{minPrice} RSD</span>
                    <PlusIcon className="w-4 h-4 text-brand-600" />
                </button>
            ) : (
                // In list: purple background, "- price +"
                <div className="flex items-center justify-center gap-1 h-8 px-3 rounded-full bg-brand-600 w-fit">
                    <div
                        onClick={handleDecrement}
                        className="flex items-center justify-center cursor-pointer"
                    >
                        <MinusIcon className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-[14px] font-semibold text-white">{minPrice} RSD</span>
                    <div
                        onClick={handleIncrement}
                        className="flex items-center justify-center cursor-pointer"
                    >
                        <PlusIcon className="w-4 h-4 text-white" />
                    </div>
                </div>
            )}
        </div>
    );
}
