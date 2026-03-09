"use client";

import Markdown from "react-markdown";
import { useListStore } from "@/shared/store/list-store";
import type { AIResponse, AIComponent } from "../types";
import { ProductCarousel } from "./ProductCarousel";
import { CartSummaryBlock } from "./CartSummaryBlock";
import { ActionButtons } from "./ActionButtons";

interface AIMessageRendererProps {
    response: AIResponse;
    onSendMessage?: (message: string) => void;
}

export function AIMessageRenderer({ response, onSendMessage }: AIMessageRendererProps) {
    const { getTotal, getItemsCount } = useListStore();

    const renderComponent = (component: AIComponent, index: number) => {
        switch (component.type) {
            case "product_carousel":
                return (
                    <ProductCarousel
                        key={index}
                        title={component.title}
                        emoji={component.emoji}
                        products={component.products}
                    />
                );

            case "list_summary":
                return (
                    <CartSummaryBlock key={index} total={getTotal()} itemsCount={getItemsCount()} />
                );

            default:
                return null;
        }
    };

    return (
        <div className="flex flex-col gap-3">
            {/* Disclaimer */}
            {response.disclaimer && (
                <p className="text-xs text-shopping-text-muted">{response.disclaimer}</p>
            )}

            {/* Main text with markdown support */}
            <div className="prose prose-sm prose-neutral max-w-none">
                <Markdown>{response.text}</Markdown>
            </div>

            {/* Components */}
            {response.components?.map((component, index) => renderComponent(component, index))}

            {/* Actions */}
            {response.actions && response.actions.length > 0 && (
                <ActionButtons actions={response.actions} onSendMessage={onSendMessage} />
            )}
        </div>
    );
}
