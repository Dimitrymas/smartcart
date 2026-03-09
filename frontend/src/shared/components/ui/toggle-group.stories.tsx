import type { Story } from "@ladle/react";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";
import {
    AlignLeftIcon,
    AlignCenterIcon,
    AlignRightIcon,
    BoldIcon,
    ItalicIcon,
    UnderlineIcon,
} from "lucide-react";

export const Default: Story = () => (
    <ToggleGroup type="single" defaultValue="center">
        <ToggleGroupItem value="left" aria-label="Left">
            <AlignLeftIcon className="size-4" />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Center">
            <AlignCenterIcon className="size-4" />
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Right">
            <AlignRightIcon className="size-4" />
        </ToggleGroupItem>
    </ToggleGroup>
);

export const Multiple: Story = () => (
    <ToggleGroup type="multiple">
        <ToggleGroupItem value="bold" aria-label="Bold">
            <BoldIcon className="size-4" />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Italic">
            <ItalicIcon className="size-4" />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="Underline">
            <UnderlineIcon className="size-4" />
        </ToggleGroupItem>
    </ToggleGroup>
);

export const Outline: Story = () => (
    <ToggleGroup type="single" variant="outline" defaultValue="center">
        <ToggleGroupItem value="left" aria-label="Left">
            <AlignLeftIcon className="size-4" />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Center">
            <AlignCenterIcon className="size-4" />
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Right">
            <AlignRightIcon className="size-4" />
        </ToggleGroupItem>
    </ToggleGroup>
);

export const Sizes: Story = () => (
    <div className="flex flex-col gap-4">
        <ToggleGroup type="single" size="sm" defaultValue="center">
            <ToggleGroupItem value="left">Left</ToggleGroupItem>
            <ToggleGroupItem value="center">Center</ToggleGroupItem>
            <ToggleGroupItem value="right">Right</ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup type="single" size="default" defaultValue="center">
            <ToggleGroupItem value="left">Left</ToggleGroupItem>
            <ToggleGroupItem value="center">Center</ToggleGroupItem>
            <ToggleGroupItem value="right">Right</ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup type="single" size="lg" defaultValue="center">
            <ToggleGroupItem value="left">Left</ToggleGroupItem>
            <ToggleGroupItem value="center">Center</ToggleGroupItem>
            <ToggleGroupItem value="right">Right</ToggleGroupItem>
        </ToggleGroup>
    </div>
);
