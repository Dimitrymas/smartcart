"use client";

import Link from "next/link";
import { format } from "date-fns";
import { Card } from "@/shared/components/ui/card";
import type { ChatType } from "../types";
import { ChevronRightIcon, MessageCircleIcon } from "lucide-react";

interface ChatListItemProps {
    chat: ChatType;
}

export function ChatListItem({ chat }: ChatListItemProps) {
    return (
        <Link href={`/shopping?chatId=${chat.id}`}>
            <Card className="p-4 hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                        <MessageCircleIcon className="w-5 h-5 text-primary" />
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="font-medium truncate">{chat.title}</h3>
                            <span className="text-xs text-muted-foreground flex-shrink-0">
                                {format(chat.updatedAt, "dd.MM.yyyy")}
                            </span>
                        </div>
                        {chat.lastMessage && (
                            <p className="text-sm text-muted-foreground truncate">
                                {chat.lastMessage}
                            </p>
                        )}
                        {chat.list && chat.list.totalProducts > 0 && (
                            <p className="text-xs text-muted-foreground">
                                {chat.list.totalProducts} items • {chat.list.totalPrice} RSD
                            </p>
                        )}
                    </div>

                    <ChevronRightIcon className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                </div>
            </Card>
        </Link>
    );
}
