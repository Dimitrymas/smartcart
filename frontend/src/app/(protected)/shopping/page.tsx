"use client";

import { useSearchParams } from "next/navigation";
import { ChatsListContainer, ShoppingChatContainer } from "@/features/shopping";

export default function ShoppingPage() {
    const searchParams = useSearchParams();
    const chatId = searchParams.get("chatId");

    // No chatId - show chats list
    if (!chatId) {
        return <ChatsListContainer />;
    }

    // Has chatId - show chat
    return <ShoppingChatContainer chatId={chatId} />;
}
