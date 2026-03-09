"use client";

import type { AIResponse } from "../types";
import { AIMessageRenderer } from "./AIMessageRenderer";

// AI sparkle icon
function AISparkleIcon({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
        </svg>
    );
}

interface AIMessageProps {
    response: AIResponse;
    timestamp: Date;
    onSendMessage?: (message: string) => void;
}

export function AIMessage({ response, onSendMessage }: AIMessageProps) {
    return (
        <div className="flex flex-col gap-2">
            {/* AI icon - purple circle with white sparkle */}
            <div className="h-8 w-8 rounded-full bg-brand-600 flex items-center justify-center">
                <AISparkleIcon className="h-4 w-4 text-white" />
            </div>

            {/* Content */}
            <div className="pl-0">
                <AIMessageRenderer response={response} onSendMessage={onSendMessage} />
            </div>
        </div>
    );
}
