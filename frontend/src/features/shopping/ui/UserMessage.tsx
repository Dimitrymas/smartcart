"use client";

interface UserMessageProps {
    content: string;
    timestamp: Date;
}

export function UserMessage({ content }: UserMessageProps) {
    return (
        <div className="flex justify-end">
            <div className="bg-bg-accent rounded-2xl rounded-br-md px-4 py-3 max-w-[85%]">
                <p className="text-sm text-foreground">{content}</p>
            </div>
        </div>
    );
}
