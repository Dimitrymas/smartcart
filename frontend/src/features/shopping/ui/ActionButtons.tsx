"use client";

import { Button } from "@/shared/components/ui/button";
import { useListStore } from "@/shared/store/list-store";
import type { Action } from "../types";

interface ActionButtonsProps {
    actions: Action[];
    onSendMessage?: (message: string) => void;
}

export function ActionButtons({ actions, onSendMessage }: ActionButtonsProps) {
    const { clearList } = useListStore();

    const handleAction = (action: Action) => {
        switch (action.type) {
            case "clear_list":
                clearList();
                onSendMessage?.("Покажи новые продукты");
                break;

            case "continue":
                onSendMessage?.("Покажи новые продукты");
                break;
        }
    };

    const getButtonVariant = (actionType: Action["type"]) => {
        switch (actionType) {
            case "clear_list":
                return "destructive" as const;
            case "continue":
                return "outline" as const;
            default:
                return "default" as const;
        }
    };

    if (actions.length === 0) return null;

    return (
        <div className="flex flex-wrap gap-2 mt-2">
            {actions.map((action, index) => (
                <Button
                    key={index}
                    variant={getButtonVariant(action.type)}
                    size="sm"
                    onClick={() => handleAction(action)}
                >
                    {action.label}
                </Button>
            ))}
        </div>
    );
}
