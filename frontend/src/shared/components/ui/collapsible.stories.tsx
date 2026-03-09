import type { Story } from "@ladle/react";
import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";
import { Button } from "./button";
import { ChevronsUpDownIcon } from "lucide-react";

export const Default: Story = () => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <Collapsible open={isOpen} onOpenChange={setIsOpen} className="w-[350px] space-y-2">
            <div className="flex items-center justify-between space-x-4 px-4">
                <h4 className="text-sm font-semibold">@peduarte starred 3 repositories</h4>
                <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="sm">
                        <ChevronsUpDownIcon className="size-4" />
                        <span className="sr-only">Toggle</span>
                    </Button>
                </CollapsibleTrigger>
            </div>
            <div className="rounded-md border border-gray-200 px-4 py-2 text-sm">
                @radix-ui/primitives
            </div>
            <CollapsibleContent className="space-y-2">
                <div className="rounded-md border border-gray-200 px-4 py-2 text-sm">
                    @radix-ui/colors
                </div>
                <div className="rounded-md border border-gray-200 px-4 py-2 text-sm">
                    @stitches/react
                </div>
            </CollapsibleContent>
        </Collapsible>
    );
};

export const Simple: Story = () => (
    <Collapsible className="w-[300px]">
        <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full justify-between">
                Click to expand
                <ChevronsUpDownIcon className="size-4" />
            </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-2 p-4 border border-gray-200 rounded-md">
            <p className="text-sm text-gray-600">
                This is the collapsible content that appears when you click the trigger.
            </p>
        </CollapsibleContent>
    </Collapsible>
);
