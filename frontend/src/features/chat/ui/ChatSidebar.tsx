"use client";

import { FC } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/components/ui/button";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Spinner } from "@/shared/components/ui/spinner";
import { MessageCircleIcon, PlusIcon } from "lucide-react";
import { cn } from "@/shared/utils/cx";
import type { ChatFragment } from "@/shared/api/graphql";

interface ChatSidebarProps {
    chats: ChatFragment[];
    activeChatId: string | null;
    onSelectChat: (chatId: string) => void;
    onCreateChat: () => void;
    loading?: boolean;
}

export const ChatSidebar: FC<ChatSidebarProps> = ({
    chats,
    activeChatId,
    onSelectChat,
    onCreateChat,
    loading,
}) => {
    const { t } = useTranslation("chat");

    return (
        <div className="flex flex-col h-full border-r border-border">
            <div className="p-4 border-b border-border">
                <Button onClick={onCreateChat} className="w-full">
                    <PlusIcon className="h-4 w-4 mr-2" />
                    {t("newChat")}
                </Button>
            </div>
            <ScrollArea className="flex-1">
                <div className="p-2">
                    {loading ? (
                        <div className="flex items-center justify-center py-8">
                            <Spinner />
                        </div>
                    ) : chats.length === 0 ? (
                        <p className="text-center text-muted-foreground text-sm py-8">
                            {t("noChats")}
                        </p>
                    ) : (
                        chats.map((chat) => {
                            const chatName = chat.name || t("chat");
                            const initials = chatName.slice(0, 2).toUpperCase();

                            return (
                                <button
                                    key={chat.id}
                                    onClick={() => onSelectChat(chat.id)}
                                    className={cn(
                                        "w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors",
                                        activeChatId === chat.id ? "bg-muted" : "hover:bg-muted/50"
                                    )}
                                >
                                    <Avatar className="h-10 w-10 shrink-0">
                                        <AvatarFallback>
                                            <MessageCircleIcon className="h-4 w-4" />
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium truncate">{chatName}</p>
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>
            </ScrollArea>
        </div>
    );
};
