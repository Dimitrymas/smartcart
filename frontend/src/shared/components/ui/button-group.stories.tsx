import type { Story } from "@ladle/react";
import { ButtonGroup, ButtonGroupText } from "./button-group";
import { Button } from "./button";
import { ChevronDownIcon, PlusIcon, MinusIcon } from "lucide-react";

export const Default: Story = () => (
    <ButtonGroup>
        <Button variant="outline">Save</Button>
        <Button variant="outline">Cancel</Button>
        <Button variant="outline">Delete</Button>
    </ButtonGroup>
);

export const WithDropdown: Story = () => (
    <ButtonGroup>
        <Button>Save changes</Button>
        <Button size="icon">
            <ChevronDownIcon className="size-4" />
        </Button>
    </ButtonGroup>
);

export const WithText: Story = () => (
    <ButtonGroup>
        <ButtonGroupText>https://</ButtonGroupText>
        <Button variant="outline">Copy URL</Button>
    </ButtonGroup>
);

export const Counter: Story = () => (
    <ButtonGroup>
        <Button variant="outline" size="icon">
            <MinusIcon className="size-4" />
        </Button>
        <ButtonGroupText className="min-w-12 justify-center">0</ButtonGroupText>
        <Button variant="outline" size="icon">
            <PlusIcon className="size-4" />
        </Button>
    </ButtonGroup>
);

export const Vertical: Story = () => (
    <ButtonGroup orientation="vertical">
        <Button variant="outline">Top</Button>
        <Button variant="outline">Middle</Button>
        <Button variant="outline">Bottom</Button>
    </ButtonGroup>
);
