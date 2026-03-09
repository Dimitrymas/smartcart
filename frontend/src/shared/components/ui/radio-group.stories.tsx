import type { Story } from "@ladle/react";
import { RadioGroup, RadioGroupItem } from "./radio-group";
import { Label } from "./label";

export const Default: Story = () => (
    <RadioGroup defaultValue="option-1">
        <div className="flex items-center gap-2">
            <RadioGroupItem value="option-1" id="option-1" />
            <Label htmlFor="option-1">Option 1</Label>
        </div>
        <div className="flex items-center gap-2">
            <RadioGroupItem value="option-2" id="option-2" />
            <Label htmlFor="option-2">Option 2</Label>
        </div>
        <div className="flex items-center gap-2">
            <RadioGroupItem value="option-3" id="option-3" />
            <Label htmlFor="option-3">Option 3</Label>
        </div>
    </RadioGroup>
);

export const Horizontal: Story = () => (
    <RadioGroup defaultValue="small" className="flex flex-row gap-4">
        <div className="flex items-center gap-2">
            <RadioGroupItem value="small" id="small" />
            <Label htmlFor="small">Small</Label>
        </div>
        <div className="flex items-center gap-2">
            <RadioGroupItem value="medium" id="medium" />
            <Label htmlFor="medium">Medium</Label>
        </div>
        <div className="flex items-center gap-2">
            <RadioGroupItem value="large" id="large" />
            <Label htmlFor="large">Large</Label>
        </div>
    </RadioGroup>
);

export const Disabled: Story = () => (
    <RadioGroup defaultValue="option-1">
        <div className="flex items-center gap-2">
            <RadioGroupItem value="option-1" id="d-1" />
            <Label htmlFor="d-1">Available</Label>
        </div>
        <div className="flex items-center gap-2">
            <RadioGroupItem value="option-2" id="d-2" disabled />
            <Label htmlFor="d-2">Disabled</Label>
        </div>
    </RadioGroup>
);
