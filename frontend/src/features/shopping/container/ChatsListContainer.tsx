"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation } from "@apollo/client/react";
import { ChatsDocument, CreateChatDocument, type ChatFragment } from "@/shared/api/graphql";
import { ChevronRightIcon } from "lucide-react";
import { Spinner } from "@/shared/components/ui/spinner";
import { ShoppingHeader } from "../ui/ShoppingHeader";

const SparkleIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 5 5" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
        <path
            d="M1.59861 0.242944C1.79277 -0.0809766 2.26217 -0.0809766 2.45633 0.242944L2.9 0.983134C2.94227 1.05366 3.00128 1.11266 3.0718 1.15493L3.81199 1.59861C4.13591 1.79277 4.13591 2.26217 3.81199 2.45633L3.0718 2.9C3.00128 2.94227 2.94227 3.00128 2.9 3.0718L2.45633 3.81199C2.26217 4.13591 1.79277 4.13591 1.59861 3.81199L1.15493 3.0718C1.11266 3.00128 1.05366 2.94227 0.983134 2.9L0.242944 2.45633C-0.0809766 2.26217 -0.0809766 1.79277 0.242944 1.59861L0.983134 1.15493C1.05366 1.11266 1.11266 1.05366 1.15493 0.983134L1.59861 0.242944Z"
            fill="currentColor"
        />
    </svg>
);

const SUGGESTION_KEYS = [
    "coffee",
    "marinate",
    "lightSnack",
    "cleaning",
    "takeWith",
    "whatToBuy",
] as const;

export function ChatsListContainer() {
    const { t } = useTranslation("shopping");
    const router = useRouter();
    const [inputValue, setInputValue] = useState("");
    const [isCreating, setIsCreating] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const { data, loading } = useQuery(ChatsDocument, {
        fetchPolicy: "cache-and-network",
    });
    const [createChat] = useMutation(CreateChatDocument);

    const chats: ChatFragment[] = data?.chats ?? [];

    const handleSubmit = async (text: string) => {
        if (!text.trim() || isCreating) return;

        setIsCreating(true);
        try {
            const { data } = await createChat({ variables: { text: text.trim() } });
            if (data?.createChat) {
                // Navigate immediately - ShoppingChatContainer will show loading state
                router.push(`/shopping?chatId=${data.createChat.id}`);
            }
        } catch (error) {
            console.error("Failed to create chat:", error);
            setIsCreating(false);
        }
        setInputValue("");
    };

    const showTextarea = isFocused || inputValue.length > 0;

    return (
        <div className="flex flex-col h-full bg-white overflow-hidden max-w-md mx-auto">
            {/* Header */}
            <ShoppingHeader
                rightContent={
                    inputValue.trim() ? (
                        <button
                            onClick={() => handleSubmit(inputValue)}
                            className="w-10 h-10 rounded-full bg-gradient-to-br from-[#a78bfa] to-[#7c3aed] flex items-center justify-center shadow-md"
                        >
                            <SparkleIcon className="w-4 h-4 text-white" />
                        </button>
                    ) : null
                }
            />

            {/* Input area - flexible */}
            <div
                className="flex-1 px-6 cursor-text flex items-center justify-center min-h-0"
                onClick={() => setIsFocused(true)}
            >
                {showTextarea ? (
                    <textarea
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => !inputValue && setIsFocused(false)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit(inputValue);
                            }
                        }}
                        placeholder={t("searchPlaceholder")}
                        autoFocus
                        className="w-full text-[16px] text-black bg-transparent outline-none resize-none placeholder:text-[#a6a6a6] text-center placeholder:text-center"
                        rows={4}
                    />
                ) : (
                    <p className="text-[16px] text-[#a6a6a6] text-center">
                        {t("searchPlaceholder")}
                    </p>
                )}
            </div>

            {/* Suggestions - fixed height */}
            <div className="flex-shrink-0 px-6 py-4">
                <div className="flex flex-wrap gap-2 justify-center">
                    {SUGGESTION_KEYS.map((key) => (
                        <button
                            key={key}
                            onClick={() => handleSubmit(t(`suggestions.${key}`))}
                            className="h-8 px-3 rounded-full bg-[#f0f2f4] text-[14px] font-semibold text-[#4f5152]"
                        >
                            {t(`suggestions.${key}`)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Chat history - scrollable with max height */}
            {(chats.length > 0 || loading) && (
                <div className="flex-shrink-0 px-6 pb-4 max-h-[35%] overflow-y-auto">
                    {chats.map((chat, index) => (
                        <button
                            key={chat.id}
                            onClick={() => router.push(`/shopping?chatId=${chat.id}`)}
                            className={`w-full flex items-center justify-between py-2 ${
                                index < chats.length - 1 ? "border-b border-[#f0f2f4]" : ""
                            }`}
                        >
                            <div className="flex flex-col items-start">
                                <p className="text-[14px] font-medium text-[#4f5152] leading-[1.35]">
                                    {chat.name}
                                </p>
                                <p className="text-[12px] text-[#a6a6a6]">{t("today")}</p>
                            </div>
                            <ChevronRightIcon className="w-3 h-3 text-[#4f5152]" />
                        </button>
                    ))}

                    {loading && chats.length === 0 && (
                        <div className="flex justify-center py-4">
                            <Spinner className="h-5 w-5" />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
