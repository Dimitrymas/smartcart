import type { Story } from "@ladle/react";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Button } from "./button";
import { Input } from "./input";
import { Label } from "./label";

export const Default: Story = () => (
    <Popover>
        <PopoverTrigger asChild>
            <Button variant="outline">Open Popover</Button>
        </PopoverTrigger>
        <PopoverContent>
            <p className="text-sm">This is the popover content.</p>
        </PopoverContent>
    </Popover>
);

export const WithForm: Story = () => (
    <Popover>
        <PopoverTrigger asChild>
            <Button variant="outline">Open Settings</Button>
        </PopoverTrigger>
        <PopoverContent className="w-80">
            <div className="grid gap-4">
                <div className="space-y-2">
                    <h4 className="font-medium leading-none">Dimensions</h4>
                    <p className="text-sm text-gray-500">Set the dimensions for the layer.</p>
                </div>
                <div className="grid gap-2">
                    <div className="grid grid-cols-3 items-center gap-4">
                        <Label htmlFor="width">Width</Label>
                        <Input id="width" defaultValue="100%" className="col-span-2 h-8" />
                    </div>
                    <div className="grid grid-cols-3 items-center gap-4">
                        <Label htmlFor="height">Height</Label>
                        <Input id="height" defaultValue="25px" className="col-span-2 h-8" />
                    </div>
                </div>
            </div>
        </PopoverContent>
    </Popover>
);

export const Positions: Story = () => (
    <div className="flex gap-4 p-10">
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline">Top</Button>
            </PopoverTrigger>
            <PopoverContent side="top">
                <p className="text-sm">Popover on top</p>
            </PopoverContent>
        </Popover>
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline">Bottom</Button>
            </PopoverTrigger>
            <PopoverContent side="bottom">
                <p className="text-sm">Popover on bottom</p>
            </PopoverContent>
        </Popover>
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline">Left</Button>
            </PopoverTrigger>
            <PopoverContent side="left">
                <p className="text-sm">Popover on left</p>
            </PopoverContent>
        </Popover>
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline">Right</Button>
            </PopoverTrigger>
            <PopoverContent side="right">
                <p className="text-sm">Popover on right</p>
            </PopoverContent>
        </Popover>
    </div>
);
