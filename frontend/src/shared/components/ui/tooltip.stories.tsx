import type { Story } from "@ladle/react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";
import { Button } from "./button";
import { PlusIcon, InfoIcon } from "lucide-react";

export const Default: Story = () => (
    <Tooltip>
        <TooltipTrigger asChild>
            <Button variant="outline">Hover me</Button>
        </TooltipTrigger>
        <TooltipContent>
            <p>This is a tooltip</p>
        </TooltipContent>
    </Tooltip>
);

export const Positions: Story = () => (
    <div className="flex gap-4 p-10">
        <Tooltip>
            <TooltipTrigger asChild>
                <Button variant="outline">Top</Button>
            </TooltipTrigger>
            <TooltipContent side="top">
                <p>Tooltip on top</p>
            </TooltipContent>
        </Tooltip>
        <Tooltip>
            <TooltipTrigger asChild>
                <Button variant="outline">Bottom</Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
                <p>Tooltip on bottom</p>
            </TooltipContent>
        </Tooltip>
        <Tooltip>
            <TooltipTrigger asChild>
                <Button variant="outline">Left</Button>
            </TooltipTrigger>
            <TooltipContent side="left">
                <p>Tooltip on left</p>
            </TooltipContent>
        </Tooltip>
        <Tooltip>
            <TooltipTrigger asChild>
                <Button variant="outline">Right</Button>
            </TooltipTrigger>
            <TooltipContent side="right">
                <p>Tooltip on right</p>
            </TooltipContent>
        </Tooltip>
    </div>
);

export const WithIcon: Story = () => (
    <div className="flex gap-4">
        <Tooltip>
            <TooltipTrigger asChild>
                <Button size="icon" variant="outline">
                    <PlusIcon className="size-4" />
                </Button>
            </TooltipTrigger>
            <TooltipContent>
                <p>Add new item</p>
            </TooltipContent>
        </Tooltip>
        <Tooltip>
            <TooltipTrigger asChild>
                <Button size="icon" variant="ghost">
                    <InfoIcon className="size-4" />
                </Button>
            </TooltipTrigger>
            <TooltipContent>
                <p>More information</p>
            </TooltipContent>
        </Tooltip>
    </div>
);
