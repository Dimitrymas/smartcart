"use client";

import { FC } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/components/ui/button";
import { ArrowLeftIcon } from "lucide-react";
import type { ChatFragment } from "@/shared/api/graphql";

interface ChatHeaderProps {
    chat: ChatFragment;
    onAddMember?: () => void;
    onBack?: () => void;
    showBackButton?: boolean;
}

export const ChatHeader: FC<ChatHeaderProps> = ({ chat, onBack, showBackButton }) => {
    const { t } = useTranslation("chat");

    return (
        <div className="flex items-center gap-3 p-4 border-b border-border">
            {showBackButton && (
                <Button variant="ghost" size="icon" onClick={onBack}>
                    <ArrowLeftIcon className="h-4 w-4" />
                </Button>
            )}
            <div className="flex-1 min-w-0">
                <h2 className="font-semibold truncate">{chat.name || t("chat")}</h2>
            </div>
        </div>
    );
};
