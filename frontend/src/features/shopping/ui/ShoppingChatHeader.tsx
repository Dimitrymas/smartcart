"use client";

import Link from "next/link";
import { useListStore } from "@/shared/store/list-store";
import { ROUTES } from "@/shared/constants/routes";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";

// Cart icon from Figma
function CartIcon({ className }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
    );
}

export function ShoppingChatHeader() {
    const itemsCount = useListStore((state) => state.getItemsCount());
    const total = useListStore((state) => state.getTotal());
    const currentChatId = useListStore((state) => state.currentChatId);

    const cartUrl = currentChatId ? `${ROUTES.CART}?chatId=${currentChatId}` : ROUTES.CART;

    return (
        <header className="flex items-center justify-between h-14 px-4">
            {/* Avatar on left */}
            <Avatar className="h-10 w-10 bg-muted">
                <AvatarFallback className="bg-muted">
                    <div className="flex gap-0.5">
                        <div className="w-3 h-3 rounded-full bg-gray-400" />
                        <div className="w-3 h-3 rounded-full bg-gray-300" />
                    </div>
                </AvatarFallback>
            </Avatar>

            {/* Cart summary on right */}
            <Link href={cartUrl} className="flex items-center gap-2">
                <CartIcon className="h-5 w-5 text-foreground" />
                <span className="text-sm font-medium text-foreground">{itemsCount}</span>
                <span className="text-sm font-medium text-foreground">
                    {total.toLocaleString()} RSD
                </span>
            </Link>
        </header>
    );
}
