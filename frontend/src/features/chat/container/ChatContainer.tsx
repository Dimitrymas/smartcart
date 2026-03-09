"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation } from "@apollo/client/react";
import { toast } from "sonner";
import { ChatSidebar } from "../ui/ChatSidebar";
import { ChatWindow } from "../ui/ChatWindow";
import { CreateChatDialog } from "../ui/CreateChatDialog";
import { useChatUIStore } from "@/shared/store/chat-store";
import { useBreakpoint } from "@/shared/hooks/use-breakpoint";
import { ChatsDocument, CreateChatDocument } from "@/shared/api/graphql";

export const ChatContainer = () => {
    const { t } = useTranslation("chat");
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const { activeChatId, setActiveChat } = useChatUIStore();
    const isMobile = !useBreakpoint("md");

    const { data, loading, refetch } = useQuery(ChatsDocument, {
        fetchPolicy: "cache-and-network",
    });

    const [createChat, { loading: creating }] = useMutation(CreateChatDocument);

    const chats = data?.chats ?? [];
    const activeChat = chats.find((c) => c.id === activeChatId) ?? null;

    const handleCreateChat = async (text: string) => {
        try {
            const result = await createChat({ variables: { text } });
            if (result.data?.createChat) {
                setCreateDialogOpen(false);
                setActiveChat(result.data.createChat.id);
                refetch();
                toast.success(t("chatCreated"));
            }
        } catch {
            toast.error(t("failedToCreateChat"));
        }
    };

    // Mobile: show either sidebar or chat
    if (isMobile) {
        if (activeChatId && activeChat) {
            return (
                <div className="h-full">
                    <ChatWindow
                        chat={activeChat}
                        onBack={() => setActiveChat(null)}
                        showBackButton
                    />
                </div>
            );
        }

        return (
            <div className="h-full">
                <ChatSidebar
                    chats={chats}
                    activeChatId={activeChatId}
                    onSelectChat={setActiveChat}
                    onCreateChat={() => setCreateDialogOpen(true)}
                    loading={loading}
                />
                <CreateChatDialog
                    open={createDialogOpen}
                    onOpenChange={setCreateDialogOpen}
                    onSubmit={handleCreateChat}
                    loading={creating}
                />
            </div>
        );
    }

    // Desktop: show sidebar and chat side by side
    return (
        <div className="flex h-full">
            <div className="w-80 shrink-0">
                <ChatSidebar
                    chats={chats}
                    activeChatId={activeChatId}
                    onSelectChat={setActiveChat}
                    onCreateChat={() => setCreateDialogOpen(true)}
                    loading={loading}
                />
            </div>
            <ChatWindow chat={activeChat} />
            <CreateChatDialog
                open={createDialogOpen}
                onOpenChange={setCreateDialogOpen}
                onSubmit={handleCreateChat}
                loading={creating}
            />
        </div>
    );
};
