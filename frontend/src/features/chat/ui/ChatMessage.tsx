"use client";

import { FC } from "react";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { cn } from "@/shared/utils/cx";
import type { ChatMessageFragment } from "@/shared/api/graphql";

interface ChatMessageProps {
    message: ChatMessageFragment;
    isOwn: boolean;
}

export const ChatMessage: FC<ChatMessageProps> = ({ message, isOwn }) => {
    const isUser = message.role === "user";
    const initials = isUser ? "ME" : "AI";

    return (
        <div
            className={cn("flex gap-2 max-w-[85%]", isOwn ? "ml-auto flex-row-reverse" : "mr-auto")}
        >
            {!isOwn && (
                <Avatar className="h-8 w-8 shrink-0 mt-auto">
                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                        {initials}
                    </AvatarFallback>
                </Avatar>
            )}
            <div className={cn("flex flex-col gap-0.5", isOwn ? "items-end" : "items-start")}>
                <div
                    className={cn(
                        "relative px-3 py-2 shadow-sm",
                        isOwn
                            ? "bg-primary text-primary-foreground rounded-2xl rounded-br-md"
                            : "bg-card border border-border rounded-2xl rounded-bl-md"
                    )}
                >
                    <p className="text-sm whitespace-pre-wrap break-words">{message.text}</p>
                </div>
            </div>
        </div>
    );
};
