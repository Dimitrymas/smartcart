import type { Story } from "@ladle/react";
import { Toggle } from "./toggle";
import { BoldIcon, ItalicIcon } from "lucide-react";

export const Default: Story = () => (
    <Toggle aria-label="Toggle bold">
        <BoldIcon className="size-4" />
    </Toggle>
);

export const Variants: Story = () => (
    <div className="flex gap-4">
        <Toggle variant="default" aria-label="Default">
            <BoldIcon className="size-4" />
        </Toggle>
        <Toggle variant="outline" aria-label="Outline">
            <ItalicIcon className="size-4" />
        </Toggle>
    </div>
);

export const Sizes: Story = () => (
    <div className="flex items-center gap-4">
        <Toggle size="sm" aria-label="Small">
            <BoldIcon className="size-4" />
        </Toggle>
        <Toggle size="default" aria-label="Default">
            <BoldIcon className="size-4" />
        </Toggle>
        <Toggle size="lg" aria-label="Large">
            <BoldIcon className="size-4" />
        </Toggle>
    </div>
);

export const WithText: Story = () => (
    <Toggle aria-label="Toggle bold">
        <BoldIcon className="size-4" />
        Bold
    </Toggle>
);

export const Disabled: Story = () => (
    <Toggle disabled aria-label="Disabled">
        <BoldIcon className="size-4" />
    </Toggle>
);
