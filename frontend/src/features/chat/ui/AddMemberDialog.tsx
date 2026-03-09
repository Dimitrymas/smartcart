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

interface AddMemberDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (userId: string) => void;
    loading?: boolean;
}

export const AddMemberDialog: FC<AddMemberDialogProps> = ({
    open,
    onOpenChange,
    onSubmit,
    loading,
}) => {
    const { t } = useTranslation("chat");
    const [userId, setUserId] = useState("");

    const handleSubmit = () => {
        const trimmed = userId.trim();
        if (trimmed) {
            onSubmit(trimmed);
            setUserId("");
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleSubmit();
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t("addMember")}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="userId">{t("userId")}</Label>
                        <Input
                            id="userId"
                            value={userId}
                            onChange={(e) => setUserId(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={t("enterUserId")}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        {t("cancel")}
                    </Button>
                    <Button onClick={handleSubmit} disabled={!userId.trim() || loading}>
                        {loading ? t("adding") : t("addMemberButton")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
