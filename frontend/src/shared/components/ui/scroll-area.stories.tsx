import type { Story } from "@ladle/react";
import { ScrollArea } from "./scroll-area";
import { Separator } from "./separator";

const tags = Array.from({ length: 50 }).map((_, i) => `Tag ${i + 1}`);

export const Default: Story = () => (
    <ScrollArea className="h-72 w-48 rounded-md border border-gray-200">
        <div className="p-4">
            <h4 className="mb-4 text-sm font-medium leading-none">Tags</h4>
            {tags.map((tag) => (
                <div key={tag}>
                    <div className="text-sm">{tag}</div>
                    <Separator className="my-2" />
                </div>
            ))}
        </div>
    </ScrollArea>
);

export const Horizontal: Story = () => (
    <ScrollArea className="w-96 whitespace-nowrap rounded-md border border-gray-200">
        <div className="flex w-max space-x-4 p-4">
            {Array.from({ length: 10 }).map((_, i) => (
                <div
                    key={i}
                    className="flex h-20 w-40 items-center justify-center rounded-md bg-gray-100 text-sm"
                >
                    Item {i + 1}
                </div>
            ))}
        </div>
    </ScrollArea>
);

export const BothDirections: Story = () => (
    <ScrollArea className="h-72 w-72 rounded-md border border-gray-200">
        <div className="p-4" style={{ width: "500px" }}>
            <h4 className="mb-4 text-sm font-medium">Scroll both ways</h4>
            {Array.from({ length: 30 }).map((_, i) => (
                <div key={i} className="mb-2 text-sm whitespace-nowrap">
                    This is a very long line of text that will require horizontal scrolling - Item{" "}
                    {i + 1}
                </div>
            ))}
        </div>
    </ScrollArea>
);
