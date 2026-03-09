import type { Story } from "@ladle/react";
import { Checkbox } from "./checkbox";
import { Label } from "./label";

export const Default: Story = () => <Checkbox />;

export const WithLabel: Story = () => (
    <div className="flex items-center gap-2">
        <Checkbox id="terms" />
        <Label htmlFor="terms">Accept terms and conditions</Label>
    </div>
);

export const States: Story = () => (
    <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
            <Checkbox id="unchecked" />
            <Label htmlFor="unchecked">Unchecked</Label>
        </div>
        <div className="flex items-center gap-2">
            <Checkbox id="checked" defaultChecked />
            <Label htmlFor="checked">Checked</Label>
        </div>
        <div className="flex items-center gap-2">
            <Checkbox id="disabled" disabled />
            <Label htmlFor="disabled">Disabled</Label>
        </div>
        <div className="flex items-center gap-2">
            <Checkbox id="disabled-checked" disabled defaultChecked />
            <Label htmlFor="disabled-checked">Disabled checked</Label>
        </div>
    </div>
);

export const CheckboxGroup: Story = () => (
    <div className="flex flex-col gap-3">
        <Label>Select your interests</Label>
        <div className="flex items-center gap-2">
            <Checkbox id="music" />
            <Label htmlFor="music">Music</Label>
        </div>
        <div className="flex items-center gap-2">
            <Checkbox id="movies" />
            <Label htmlFor="movies">Movies</Label>
        </div>
        <div className="flex items-center gap-2">
            <Checkbox id="sports" />
            <Label htmlFor="sports">Sports</Label>
        </div>
    </div>
);
