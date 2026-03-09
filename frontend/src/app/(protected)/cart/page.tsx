"use client";

import { useSearchParams } from "next/navigation";
import { CartContainer } from "@/features/shopping";

export default function CartPage() {
    const searchParams = useSearchParams();
    const chatId = searchParams.get("chatId");

    return <CartContainer chatId={chatId} />;
}
