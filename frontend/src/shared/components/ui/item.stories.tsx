import type { Story } from "@ladle/react";
import {
    Item,
    ItemContent,
    ItemTitle,
    ItemDescription,
    ItemMedia,
    ItemActions,
    ItemGroup,
    ItemSeparator,
} from "./item";
import { Button } from "./button";
import { FileIcon, MoreVerticalIcon, UserIcon } from "lucide-react";

export const Default: Story = () => (
    <Item variant="outline" className="max-w-md">
        <ItemMedia variant="icon">
            <FileIcon />
        </ItemMedia>
        <ItemContent>
            <ItemTitle>Document.pdf</ItemTitle>
            <ItemDescription>Uploaded 2 days ago</ItemDescription>
        </ItemContent>
        <ItemActions>
            <Button variant="ghost" size="icon">
                <MoreVerticalIcon className="size-4" />
            </Button>
        </ItemActions>
    </Item>
);

export const Simple: Story = () => (
    <Item variant="outline" className="max-w-md">
        <ItemContent>
            <ItemTitle>Simple Item</ItemTitle>
        </ItemContent>
    </Item>
);

export const ItemGroupExample: Story = () => (
    <ItemGroup className="max-w-md rounded-md border">
        <Item>
            <ItemMedia variant="icon">
                <UserIcon />
            </ItemMedia>
            <ItemContent>
                <ItemTitle>John Doe</ItemTitle>
                <ItemDescription>john@example.com</ItemDescription>
            </ItemContent>
        </Item>
        <ItemSeparator />
        <Item>
            <ItemMedia variant="icon">
                <UserIcon />
            </ItemMedia>
            <ItemContent>
                <ItemTitle>Jane Smith</ItemTitle>
                <ItemDescription>jane@example.com</ItemDescription>
            </ItemContent>
        </Item>
        <ItemSeparator />
        <Item>
            <ItemMedia variant="icon">
                <UserIcon />
            </ItemMedia>
            <ItemContent>
                <ItemTitle>Bob Johnson</ItemTitle>
                <ItemDescription>bob@example.com</ItemDescription>
            </ItemContent>
        </Item>
    </ItemGroup>
);

export const Sizes: Story = () => (
    <div className="flex flex-col gap-4 max-w-md">
        <Item variant="outline" size="default">
            <ItemContent>
                <ItemTitle>Default size</ItemTitle>
                <ItemDescription>More padding</ItemDescription>
            </ItemContent>
        </Item>
        <Item variant="outline" size="sm">
            <ItemContent>
                <ItemTitle>Small size</ItemTitle>
                <ItemDescription>Less padding</ItemDescription>
            </ItemContent>
        </Item>
    </div>
);
