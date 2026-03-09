import type { Story } from "@ladle/react";
import { toast } from "sonner";
import { Button } from "./button";

export const Default: Story = () => (
    <div className="flex flex-wrap gap-2">
        <Button onClick={() => toast("Default toast")}>Default</Button>
        <Button onClick={() => toast.success("Success! Your changes have been saved.")}>
            Success
        </Button>
        <Button onClick={() => toast.error("Error! Something went wrong.")}>Error</Button>
        <Button onClick={() => toast.warning("Warning! This action cannot be undone.")}>
            Warning
        </Button>
        <Button onClick={() => toast.info("Info! Here's some information.")}>Info</Button>
    </div>
);

export const WithDescription: Story = () => (
    <Button
        onClick={() =>
            toast("Event has been created", {
                description: "Sunday, December 03, 2023 at 9:00 AM",
            })
        }
    >
        Show Toast with Description
    </Button>
);

export const WithAction: Story = () => (
    <Button
        onClick={() =>
            toast("Event has been created", {
                description: "Sunday, December 03, 2023 at 9:00 AM",
                action: {
                    label: "Undo",
                    onClick: () => console.log("Undo"),
                },
            })
        }
    >
        Show Toast with Action
    </Button>
);

export const Loading: Story = () => (
    <Button
        onClick={() => {
            const toastId = toast.loading("Loading...");
            setTimeout(() => {
                toast.success("Done!", { id: toastId });
            }, 2000);
        }}
    >
        Show Loading Toast
    </Button>
);
