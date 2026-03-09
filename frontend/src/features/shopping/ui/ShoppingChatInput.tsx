"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { SendIcon } from "lucide-react";
import { ROUTES } from "@/shared/constants/routes";
import { useListStore } from "@/shared/store/list-store";

// Shopping basket icon from Figma
function ShoppingBasketIcon({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
            <path d="M23.2669 9.034C22.9855 8.70928 22.6377 8.44891 22.2471 8.27051C21.8565 8.09211 21.4321 7.99986 21.0028 8H20.9169C20.4186 3.506 16.6036 0 11.9846 0C7.36563 0 3.55062 3.506 3.05227 8H2.99634C2.567 7.99996 2.14267 8.09232 1.75209 8.27082C1.36151 8.44932 1.0138 8.70979 0.732522 9.03458C0.451244 9.35937 0.242966 9.7409 0.121796 10.1533C0.000625635 10.5658 -0.0306056 10.9994 0.0302175 11.425L1.08983 18.849C1.50928 21.786 4.05995 24 7.02208 24H16.9781C19.9402 24 22.4909 21.785 22.9103 18.849L23.9699 11.425C24.0306 10.9993 23.9992 10.5655 23.8779 10.153C23.7566 9.74047 23.5482 9.35887 23.2669 9.034ZM11.9846 2C15.5 2 18.4172 4.613 18.9036 8H5.06564C5.552 4.613 8.46919 2 11.9846 2ZM7.98981 19C7.98981 19.2652 7.8846 19.5196 7.6973 19.7071C7.51001 19.8946 7.25599 20 6.99112 20C6.72625 20 6.47223 19.8946 6.28494 19.7071C6.09764 19.5196 5.99243 19.2652 5.99243 19V13C5.99243 12.7348 6.09764 12.4804 6.28494 12.2929C6.47223 12.1054 6.72625 12 6.99112 12C7.25599 12 7.51001 12.1054 7.6973 12.2929C7.8846 12.4804 7.98981 12.7348 7.98981 13V19ZM12.9833 19C12.9833 19.2652 12.8781 19.5196 12.6908 19.7071C12.5035 19.8946 12.2495 20 11.9846 20C11.7197 20 11.4657 19.8946 11.2784 19.7071C11.0911 19.5196 10.9859 19.2652 10.9859 19V13C10.9859 12.7348 11.0911 12.4804 11.2784 12.2929C11.4657 12.1054 11.7197 12 11.9846 12C12.2495 12 12.5035 12.1054 12.6908 12.2929C12.8781 12.4804 12.9833 12.7348 12.9833 13V19ZM17.9768 19C17.9768 19.2652 17.8715 19.5196 17.6843 19.7071C17.497 19.8946 17.2429 20 16.9781 20C16.7132 20 16.4592 19.8946 16.2719 19.7071C16.0846 19.5196 15.9794 19.2652 15.9794 19V13C15.9794 12.7348 16.0846 12.4804 16.2719 12.2929C16.4592 12.1054 16.7132 12 16.9781 12C17.2429 12 17.497 12.1054 17.6843 12.2929C17.8715 12.4804 17.9768 12.7348 17.9768 13V19Z" />
        </svg>
    );
}

interface ShoppingChatInputProps {
    onSendMessage: (message: string) => void;
    disabled?: boolean;
}

export function ShoppingChatInput({ onSendMessage, disabled = false }: ShoppingChatInputProps) {
    const { t } = useTranslation("shopping");
    const router = useRouter();
    const [message, setMessage] = useState("");
    const itemsCount = useListStore((state) => state.getItemsCount());
    const currentChatId = useListStore((state) => state.currentChatId);

    const handleSubmit = () => {
        const trimmedMessage = message.trim();
        if (trimmedMessage && !disabled) {
            onSendMessage(trimmedMessage);
            setMessage("");
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    const handleCartClick = () => {
        const url = currentChatId ? `${ROUTES.CART}?chatId=${currentChatId}` : ROUTES.CART;
        router.push(url);
    };

    return (
        <div className="p-4 bg-transparent">
            <div className="flex gap-2 items-center">
                <div className="flex-1 relative">
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={t("inputPlaceholder")}
                        disabled={disabled}
                        className="w-full h-12 px-4 pr-12 rounded-full border border-gray-200 bg-transparent text-[14px] placeholder:text-shopping-text-muted focus:outline-none focus:border-brand-600"
                    />
                    {message.trim() && (
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={disabled}
                            className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-full bg-brand-600 text-white"
                        >
                            <SendIcon className="h-4 w-4" />
                        </button>
                    )}
                </div>
                {itemsCount > 0 && (
                    <button
                        type="button"
                        onClick={handleCartClick}
                        className="h-12 w-14 flex items-center justify-center rounded-full bg-brand-600 text-white flex-shrink-0"
                    >
                        <ShoppingBasketIcon className="h-6 w-6" />
                    </button>
                )}
            </div>
        </div>
    );
}
