import type { Story } from "@ladle/react";
import { Input } from "./input";
import { Label } from "./label";

export const Default: Story = () => <Input placeholder="Enter text..." />;

export const Types: Story = () => (
    <div className="flex flex-col gap-4 max-w-sm">
        <div className="space-y-2">
            <Label>Text</Label>
            <Input type="text" placeholder="Text input" />
        </div>
        <div className="space-y-2">
            <Label>Email</Label>
            <Input type="email" placeholder="email@example.com" />
        </div>
        <div className="space-y-2">
            <Label>Password</Label>
            <Input type="password" placeholder="Password" />
        </div>
        <div className="space-y-2">
            <Label>Number</Label>
            <Input type="number" placeholder="0" />
        </div>
    </div>
);

export const States: Story = () => (
    <div className="flex flex-col gap-4 max-w-sm">
        <Input placeholder="Default" />
        <Input placeholder="Disabled" disabled />
        <Input placeholder="Invalid" aria-invalid="true" />
    </div>
);

export const WithLabel: Story = () => (
    <div className="space-y-2 max-w-sm">
        <Label htmlFor="email">Email address</Label>
        <Input id="email" type="email" placeholder="Enter your email" />
    </div>
);
