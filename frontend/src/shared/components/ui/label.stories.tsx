import type { Story } from "@ladle/react";
import { Label } from "./label";
import { Input } from "./input";
import { Checkbox } from "./checkbox";

export const Default: Story = () => <Label>Label text</Label>;

export const WithInput: Story = () => (
    <div className="space-y-2 max-w-sm">
        <Label htmlFor="name">Full name</Label>
        <Input id="name" placeholder="Enter your name" />
    </div>
);

export const WithCheckbox: Story = () => (
    <div className="flex items-center gap-2">
        <Checkbox id="terms" />
        <Label htmlFor="terms">I agree to the terms of service</Label>
    </div>
);

export const Required: Story = () => (
    <div className="space-y-2 max-w-sm">
        <Label htmlFor="email">
            Email <span className="text-red-500">*</span>
        </Label>
        <Input id="email" type="email" placeholder="Enter your email" required />
    </div>
);
