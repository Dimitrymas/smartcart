import type { Story } from "@ladle/react";
import { Textarea } from "./textarea";
import { Label } from "./label";

export const Default: Story = () => <Textarea placeholder="Enter your message..." />;

export const States: Story = () => (
    <div className="flex flex-col gap-4 max-w-sm">
        <Textarea placeholder="Default" />
        <Textarea placeholder="Disabled" disabled />
        <Textarea placeholder="Invalid" aria-invalid="true" />
    </div>
);

export const WithLabel: Story = () => (
    <div className="space-y-2 max-w-sm">
        <Label htmlFor="message">Message</Label>
        <Textarea id="message" placeholder="Type your message here..." />
    </div>
);

export const CustomHeight: Story = () => (
    <div className="flex flex-col gap-4 max-w-sm">
        <Textarea placeholder="Default height" />
        <Textarea placeholder="Taller" className="min-h-[150px]" />
    </div>
);
