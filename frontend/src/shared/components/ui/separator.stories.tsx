import type { Story } from "@ladle/react";
import { Separator } from "./separator";

export const Default: Story = () => (
    <div className="w-full max-w-md">
        <div className="space-y-1">
            <h4 className="text-sm font-medium">Radix Primitives</h4>
            <p className="text-sm text-gray-500">An open-source UI component library.</p>
        </div>
        <Separator className="my-4" />
        <div className="flex h-5 items-center space-x-4 text-sm">
            <div>Blog</div>
            <Separator orientation="vertical" />
            <div>Docs</div>
            <Separator orientation="vertical" />
            <div>Source</div>
        </div>
    </div>
);

export const Horizontal: Story = () => (
    <div className="space-y-4 w-full max-w-md">
        <p className="text-sm">Content above</p>
        <Separator />
        <p className="text-sm">Content below</p>
    </div>
);

export const Vertical: Story = () => (
    <div className="flex h-10 items-center space-x-4">
        <span className="text-sm">Item 1</span>
        <Separator orientation="vertical" />
        <span className="text-sm">Item 2</span>
        <Separator orientation="vertical" />
        <span className="text-sm">Item 3</span>
    </div>
);
