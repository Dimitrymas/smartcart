import type { Story } from "@ladle/react";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "./select";
import { Label } from "./label";

export const Default: Story = () => (
    <Select>
        <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Select an option" />
        </SelectTrigger>
        <SelectContent>
            <SelectItem value="option-1">Option 1</SelectItem>
            <SelectItem value="option-2">Option 2</SelectItem>
            <SelectItem value="option-3">Option 3</SelectItem>
        </SelectContent>
    </Select>
);

export const WithGroups: Story = () => (
    <Select>
        <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Select a fruit" />
        </SelectTrigger>
        <SelectContent>
            <SelectGroup>
                <SelectLabel>Fruits</SelectLabel>
                <SelectItem value="apple">Apple</SelectItem>
                <SelectItem value="banana">Banana</SelectItem>
                <SelectItem value="orange">Orange</SelectItem>
            </SelectGroup>
            <SelectGroup>
                <SelectLabel>Vegetables</SelectLabel>
                <SelectItem value="carrot">Carrot</SelectItem>
                <SelectItem value="potato">Potato</SelectItem>
            </SelectGroup>
        </SelectContent>
    </Select>
);

export const Sizes: Story = () => (
    <div className="flex flex-col gap-4">
        <Select>
            <SelectTrigger size="sm" className="w-[200px]">
                <SelectValue placeholder="Small" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="1">Option 1</SelectItem>
                <SelectItem value="2">Option 2</SelectItem>
            </SelectContent>
        </Select>
        <Select>
            <SelectTrigger size="default" className="w-[200px]">
                <SelectValue placeholder="Default" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="1">Option 1</SelectItem>
                <SelectItem value="2">Option 2</SelectItem>
            </SelectContent>
        </Select>
    </div>
);

export const WithLabel: Story = () => (
    <div className="space-y-2">
        <Label>Country</Label>
        <Select>
            <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Select country" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="us">United States</SelectItem>
                <SelectItem value="uk">United Kingdom</SelectItem>
                <SelectItem value="de">Germany</SelectItem>
                <SelectItem value="fr">France</SelectItem>
            </SelectContent>
        </Select>
    </div>
);

export const Disabled: Story = () => (
    <Select disabled>
        <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Disabled" />
        </SelectTrigger>
        <SelectContent>
            <SelectItem value="1">Option 1</SelectItem>
        </SelectContent>
    </Select>
);
