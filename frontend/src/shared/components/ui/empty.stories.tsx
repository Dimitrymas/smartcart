import type { Story } from "@ladle/react";
import {
    Empty,
    EmptyHeader,
    EmptyTitle,
    EmptyDescription,
    EmptyContent,
    EmptyMedia,
} from "./empty";
import { Button } from "./button";
import { InboxIcon, SearchIcon, FileIcon } from "lucide-react";

export const Default: Story = () => (
    <Empty className="border">
        <EmptyHeader>
            <EmptyMedia variant="icon">
                <InboxIcon />
            </EmptyMedia>
            <EmptyTitle>No messages</EmptyTitle>
            <EmptyDescription>
                You don't have any messages yet. Start a conversation!
            </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
            <Button>Compose Message</Button>
        </EmptyContent>
    </Empty>
);

export const SearchEmpty: Story = () => (
    <Empty className="border">
        <EmptyHeader>
            <EmptyMedia variant="icon">
                <SearchIcon />
            </EmptyMedia>
            <EmptyTitle>No results found</EmptyTitle>
            <EmptyDescription>
                Try adjusting your search or filter to find what you're looking for.
            </EmptyDescription>
        </EmptyHeader>
    </Empty>
);

export const NoFiles: Story = () => (
    <Empty className="border">
        <EmptyHeader>
            <EmptyMedia variant="icon">
                <FileIcon />
            </EmptyMedia>
            <EmptyTitle>No files uploaded</EmptyTitle>
            <EmptyDescription>Drag and drop files here or click the button below.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
            <Button variant="outline">Upload Files</Button>
        </EmptyContent>
    </Empty>
);
