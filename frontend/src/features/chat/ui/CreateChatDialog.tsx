"use client";

import { FC, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Label } from "@/shared/components/ui/label";

interface CreateChatDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (text: string) => void;
    loading?: boolean;
}

export const CreateChatDialog: FC<CreateChatDialogProps> = ({
    open,
    onOpenChange,
    onSubmit,
    loading,
}) => {
    const { t } = useTranslation("chat");
    const [message, setMessage] = useState("");

    const handleSubmit = () => {
        if (message.trim()) {
            onSubmit(message.trim());
            setMessage("");
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t("createChat")}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label>{t("startNewChat")}</Label>
                        <Input
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={t("enterFirstMessage")}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        {t("cancel")}
                    </Button>
                    <Button onClick={handleSubmit} disabled={!message.trim() || loading}>
                        {loading ? t("creating") : t("create")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
