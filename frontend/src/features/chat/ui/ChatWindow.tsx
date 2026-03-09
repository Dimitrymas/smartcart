"use client";

import { FC, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useSubscription } from "@apollo/client/react";
import {
    Empty,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
    EmptyDescription,
} from "@/shared/components/ui/empty";
import { Spinner } from "@/shared/components/ui/spinner";
import { MessageCircleIcon } from "lucide-react";
import { toast } from "sonner";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";
import { ChatHeader } from "./ChatHeader";
import { AddMemberDialog } from "./AddMemberDialog";
import {
    GetChatMessagesDocument,
    SendChatMessageDocument,
    MessageReceivedDocument,
} from "@/shared/api/graphql";
import type { ChatFragment, ChatMessageFragment } from "@/shared/api/graphql";
import { useUserStore } from "@/shared/store/user-store";

interface ChatWindowProps {
    chat: ChatFragment | null;
    onBack?: () => void;
    showBackButton?: boolean;
}

export const ChatWindow: FC<ChatWindowProps> = ({ chat, onBack, showBackButton }) => {
    const { t } = useTranslation("chat");
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const [addMemberOpen, setAddMemberOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessageFragment[]>([]);
    const { user } = useUserStore();

    const { loading, data } = useQuery(GetChatMessagesDocument, {
        variables: { chatId: chat?.id ?? "", limit: 100, skip: 0 },
        skip: !chat,
        fetchPolicy: "network-only",
    });

    const [sendMessage, { loading: sending }] = useMutation(SendChatMessageDocument);

    // Subscription for new messages
    useSubscription(MessageReceivedDocument, {
        variables: { threadId: chat?.id ?? "" },
        skip: !chat,
        onData: ({ data: subData }) => {
            if (subData?.data?.messageReceived) {
                setMessages((prev) => {
                    const exists = prev.some((m) => m.id === subData.data!.messageReceived.id);
                    if (exists) return prev;
                    return [...prev, subData.data!.messageReceived];
                });
            }
        },
    });

    // Update messages when query data changes (reverse to show oldest first)
    useEffect(() => {
        if (data?.getChatMessages) {
            setMessages([...data.getChatMessages].reverse());
        }
    }, [data]);

    // Scroll to bottom when messages change
    useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async (text: string) => {
        if (!chat) return;
        try {
            const result = await sendMessage({
                variables: { chatId: chat.id, text },
            });
            // SendChatMessage returns ChatResponseType, not a message
            // We need to add the user's message manually and then the AI response
            if (result.data?.sendChatMessage) {
                // Add AI response as a message
                const aiMessage: ChatMessageFragment = {
                    __typename: "ChatMessageType",
                    id: `ai-${Date.now()}`,
                    role: "assistant",
                    text: result.data.sendChatMessage.text,
                    suggestions: result.data.sendChatMessage.suggestions,
                };
                setMessages((prev) => [...prev, aiMessage]);
            }
        } catch {
            toast.error(t("failedToSendMessage"));
        }
    };

    const handleAddMember = async (_userId: string) => {
        // Add member functionality not available in new API
        setAddMemberOpen(false);
        toast.info(t("featureNotAvailable"));
    };

    if (!chat) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <Empty>
                    <EmptyHeader>
                        <EmptyMedia variant="icon">
                            <MessageCircleIcon />
                        </EmptyMedia>
                        <EmptyTitle>{t("selectChat")}</EmptyTitle>
                        <EmptyDescription>{t("selectChatDescription")}</EmptyDescription>
                    </EmptyHeader>
                </Empty>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col h-full">
            <ChatHeader
                chat={chat}
                onAddMember={() => setAddMemberOpen(true)}
                onBack={onBack}
                showBackButton={showBackButton}
            />
            <div ref={scrollAreaRef} className="flex-1 overflow-y-auto">
                <div className="p-4">
                    {loading ? (
                        <div className="flex items-center justify-center py-8">
                            <Spinner />
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="flex items-center justify-center py-8">
                            <p className="text-muted-foreground text-sm">{t("noMessages")}</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {messages.map((message) => (
                                <ChatMessage
                                    key={message.id}
                                    message={message}
                                    isOwn={message.role === "user"}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <ChatInput onSend={handleSend} disabled={sending} />
            <AddMemberDialog
                open={addMemberOpen}
                onOpenChange={setAddMemberOpen}
                onSubmit={handleAddMember}
                loading={false}
            />
        </div>
    );
};
