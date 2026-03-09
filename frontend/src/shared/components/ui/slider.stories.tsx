import type { Story } from "@ladle/react";
import { Slider } from "./slider";
import { Label } from "./label";

export const Default: Story = () => <Slider defaultValue={[50]} max={100} step={1} />;

export const WithLabel: Story = () => (
    <div className="space-y-4 max-w-sm">
        <Label>Volume</Label>
        <Slider defaultValue={[75]} max={100} step={1} />
    </div>
);

export const Range: Story = () => (
    <div className="space-y-4 max-w-sm">
        <Label>Price Range</Label>
        <Slider defaultValue={[25, 75]} max={100} step={1} />
    </div>
);

export const Steps: Story = () => (
    <div className="flex flex-col gap-6 max-w-sm">
        <div className="space-y-2">
            <Label>Step: 1</Label>
            <Slider defaultValue={[50]} max={100} step={1} />
        </div>
        <div className="space-y-2">
            <Label>Step: 10</Label>
            <Slider defaultValue={[50]} max={100} step={10} />
        </div>
        <div className="space-y-2">
            <Label>Step: 25</Label>
            <Slider defaultValue={[50]} max={100} step={25} />
        </div>
    </div>
);

export const Disabled: Story = () => <Slider defaultValue={[50]} max={100} step={1} disabled />;
