"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useShoppingChat, useShoppingList } from "../hooks";
import { ShoppingChatInput } from "../ui/ShoppingChatInput";
import { UserMessage } from "../ui/UserMessage";
import { AIMessage } from "../ui/AIMessage";
import { ThinkingIndicator } from "../ui/ThinkingIndicator";
import { ArrowLeftIcon } from "lucide-react";
import type { AIResponse } from "../types";
import { ROUTES } from "@/shared/constants/routes";

interface ShoppingChatContainerProps {
    chatId: string;
}

export function ShoppingChatContainer({ chatId }: ShoppingChatContainerProps) {
    const { t } = useTranslation("shopping");
    const router = useRouter();
    const { messages, isLoading, sendMessage } = useShoppingChat({ chatId });

    // Sync list-store with server data (this hook handles the sync internally)
    useShoppingList({ chatId });

    const handleBack = () => {
        router.push(ROUTES.SHOPPING);
    };

    const parseAIResponse = (content: string): AIResponse | null => {
        try {
            return JSON.parse(content);
        } catch {
            return null;
        }
    };

    return (
        <div className="flex flex-col h-full max-w-md mx-auto bg-white">
            {/* Back button */}
            <div className="px-4 py-3">
                <button
                    onClick={handleBack}
                    className="flex items-center justify-center h-10 w-10 rounded-full hover:bg-muted"
                >
                    <ArrowLeftIcon className="h-5 w-5" />
                </button>
            </div>

            {/* Messages container */}
            <div className="flex-1 overflow-y-auto px-4 py-4">
                {messages.length === 0 && (
                    <div className="text-center text-muted-foreground py-8">
                        <p className="text-sm">{t("welcome")}</p>
                        <p className="text-xs mt-2">{t("welcomeExample")}</p>
                    </div>
                )}

                <div className="space-y-6">
                    {messages.map((message) => {
                        if (message.role === "user") {
                            return (
                                <UserMessage
                                    key={message.id}
                                    content={message.content}
                                    timestamp={message.timestamp}
                                />
                            );
                        }

                        const aiResponse = parseAIResponse(message.content);
                        if (!aiResponse) return null;

                        return (
                            <AIMessage
                                key={message.id}
                                response={aiResponse}
                                timestamp={message.timestamp}
                                onSendMessage={sendMessage}
                            />
                        );
                    })}
                </div>

                {isLoading && <ThinkingIndicator />}
            </div>

            <ShoppingChatInput onSendMessage={sendMessage} disabled={isLoading} />
        </div>
    );
}
