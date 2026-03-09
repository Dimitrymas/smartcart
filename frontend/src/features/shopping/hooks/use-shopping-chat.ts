"use client";

import { useState, useCallback, useEffect } from "react";
import { useQuery, useMutation, useSubscription } from "@apollo/client/react";
import { useListStore } from "@/shared/store/list-store";
import {
    ChatDocument,
    GetChatMessagesDocument,
    SendChatMessageDocument,
    CreateChatDocument,
    MessageReceivedDocument,
    type ChatFragment,
    type ChatMessageFragment,
    type ChatResponseSuggestionFragment,
    type ProductFragment,
} from "@/shared/api/graphql";
import type { MessageType, AIResponse, ProductType, ProductCarouselComponent } from "../types";

interface UseShoppingChatOptions {
    chatId?: string;
}

interface UseShoppingChatReturn {
    chat: ChatFragment | null;
    messages: MessageType[];
    isLoading: boolean;
    sendMessage: (content: string) => void;
}

// Transform API Product to UI ProductType
function transformProduct(product: ProductFragment): ProductType {
    return {
        id: product.id,
        name: product.title,
        unit: product.unit ?? "kom",
        image_url: product.image ?? null,
        isLiked: product.isLiked ?? false,
        prices: product.prices.map((p) => ({
            shop: {
                id: p.shopId,
                name: p.shopName ?? "",
                logo_url: null,
            },
            price: p.price,
            available: true,
        })),
    };
}

// Transform API suggestions to UI components
function transformSuggestionsToComponents(
    suggestions: ChatResponseSuggestionFragment[]
): ProductCarouselComponent[] {
    return suggestions.map((suggestion) => ({
        type: "product_carousel" as const,
        title: suggestion.name,
        emoji: "🛒",
        products: suggestion.products.map(transformProduct),
    }));
}

// Transform API ChatMessage to UI MessageType
function transformMessage(msg: ChatMessageFragment): MessageType {
    const isAssistant = msg.role === "assistant";

    // For assistant messages, construct AIResponse structure
    let content = msg.text;
    if (isAssistant && msg.suggestions && msg.suggestions.length > 0) {
        const aiResponse: AIResponse = {
            text: msg.text,
            components: transformSuggestionsToComponents(msg.suggestions),
        };
        content = JSON.stringify(aiResponse);
    } else if (isAssistant) {
        // Simple text response
        const aiResponse: AIResponse = {
            text: msg.text,
        };
        content = JSON.stringify(aiResponse);
    }

    return {
        id: msg.id,
        role: msg.role as "user" | "assistant",
        content,
        timestamp: new Date(),
    };
}

export function useShoppingChat({ chatId }: UseShoppingChatOptions = {}): UseShoppingChatReturn {
    const [localMessages, setLocalMessages] = useState<MessageType[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const { setCurrentChat } = useListStore();

    // Query chat details
    const { data: chatData } = useQuery(ChatDocument, {
        variables: { chatId: chatId ?? "" },
        skip: !chatId || chatId === "new",
    });

    // Query chat messages
    const { data: messagesData, refetch: refetchMessages } = useQuery(GetChatMessagesDocument, {
        variables: { chatId: chatId ?? "", limit: 50, skip: 0 },
        skip: !chatId || chatId === "new",
        fetchPolicy: "cache-and-network",
    });

    // Mutations
    const [sendChatMessageMutation] = useMutation(SendChatMessageDocument);
    const [createChatMutation] = useMutation(CreateChatDocument);

    // Subscribe to new messages
    useSubscription(MessageReceivedDocument, {
        variables: { threadId: chatId ?? "" },
        skip: !chatId || chatId === "new",
        onData: ({ data }) => {
            if (data.data?.messageReceived) {
                const newMessage = transformMessage(data.data.messageReceived);
                // Only add if not already in messages (dedup by id)
                setLocalMessages((prev) => {
                    const exists = prev.some((m) => m.id === newMessage.id);
                    if (exists) return prev;
                    return [...prev, newMessage];
                });
                // Clear loading when AI responds
                if (newMessage.role === "assistant") {
                    setIsLoading(false);
                }
            }
        },
    });

    const chat = chatData?.chat ?? null;

    // Transform API messages to UI format
    const apiMessages: MessageType[] = (messagesData?.getChatMessages ?? []).map(transformMessage);

    // Combine API messages with local optimistic messages
    const messages = [...apiMessages, ...localMessages];

    // Check if we should show loading (last message is from user = AI is thinking)
    const lastMessage = messages[messages.length - 1];
    const isWaitingForAI = lastMessage?.role === "user" && !isLoading;
    const showLoading = isLoading || isWaitingForAI;

    // Set current chat when component mounts
    useEffect(() => {
        if (chatId && chatId !== "new") {
            setCurrentChat(chatId);
        }
        return () => {
            setCurrentChat(null);
        };
    }, [chatId, setCurrentChat]);

    const sendMessage = useCallback(
        async (content: string) => {
            // Create optimistic user message
            const userMessage: MessageType = {
                id: `msg-${Date.now()}`,
                role: "user",
                content,
                timestamp: new Date(),
            };

            setLocalMessages((prev) => [...prev, userMessage]);
            setIsLoading(true);

            try {
                let activeChatId = chatId;

                // If this is a new chat, create it first
                if (!chatId || chatId === "new") {
                    const { data: createData } = await createChatMutation({
                        variables: { text: content },
                    });

                    if (createData?.createChat) {
                        activeChatId = createData.createChat.id;
                        setCurrentChat(activeChatId);
                        // Redirect to the new chat will be handled by the container
                    }
                } else {
                    // Send message to existing chat
                    const { data: responseData } = await sendChatMessageMutation({
                        variables: { chatId: activeChatId!, text: content },
                    });

                    if (responseData?.sendChatMessage) {
                        const response = responseData.sendChatMessage;
                        const aiResponse: AIResponse = {
                            text: response.text,
                            components: response.suggestions
                                ? transformSuggestionsToComponents(response.suggestions)
                                : undefined,
                        };

                        const assistantMessage: MessageType = {
                            id: `msg-${Date.now()}-ai`,
                            role: "assistant",
                            content: JSON.stringify(aiResponse),
                            timestamp: new Date(),
                        };

                        setLocalMessages((prev) => [...prev, assistantMessage]);
                    }
                }

                // Refetch messages to sync with server
                if (activeChatId && activeChatId !== "new") {
                    await refetchMessages({ chatId: activeChatId, limit: 50, skip: 0 });
                    // Clear local messages after refetch
                    setLocalMessages([]);
                }
            } catch (error) {
                console.error("Failed to send message:", error);
            } finally {
                setIsLoading(false);
            }
        },
        [chatId, sendChatMessageMutation, createChatMutation, refetchMessages, setCurrentChat]
    );

    return {
        chat,
        messages,
        isLoading: showLoading,
        sendMessage,
    };
}
