import type { Story } from "@ladle/react";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupText,
    InputGroupInput,
} from "./input-group";
import { SearchIcon, EyeIcon, AtSignIcon, LinkIcon } from "lucide-react";

export const Default: Story = () => (
    <InputGroup className="max-w-sm">
        <InputGroupAddon>
            <SearchIcon className="size-4" />
        </InputGroupAddon>
        <InputGroupInput placeholder="Search..." />
    </InputGroup>
);

export const WithButton: Story = () => (
    <InputGroup className="max-w-sm">
        <InputGroupInput type="password" placeholder="Password" />
        <InputGroupAddon align="inline-end">
            <InputGroupButton size="icon-xs">
                <EyeIcon className="size-4" />
            </InputGroupButton>
        </InputGroupAddon>
    </InputGroup>
);

export const WithText: Story = () => (
    <InputGroup className="max-w-sm">
        <InputGroupAddon>
            <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput placeholder="example.com" />
    </InputGroup>
);

export const Email: Story = () => (
    <InputGroup className="max-w-sm">
        <InputGroupAddon>
            <AtSignIcon className="size-4" />
        </InputGroupAddon>
        <InputGroupInput type="email" placeholder="Email" />
    </InputGroup>
);

export const BothSides: Story = () => (
    <InputGroup className="max-w-sm">
        <InputGroupAddon>
            <LinkIcon className="size-4" />
        </InputGroupAddon>
        <InputGroupInput placeholder="Enter URL" />
        <InputGroupAddon align="inline-end">
            <InputGroupButton>Copy</InputGroupButton>
        </InputGroupAddon>
    </InputGroup>
);
