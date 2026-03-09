import type { Story } from "@ladle/react";
import { Alert, AlertTitle, AlertDescription } from "./alert";
import { InfoIcon, AlertTriangleIcon, CheckCircleIcon, XCircleIcon } from "lucide-react";

export const Default: Story = () => (
    <Alert>
        <InfoIcon />
        <div>
            <AlertTitle>Heads up!</AlertTitle>
            <AlertDescription>You can add components to your app using the CLI.</AlertDescription>
        </div>
    </Alert>
);

export const Variants: Story = () => (
    <div className="flex flex-col gap-4">
        <Alert variant="default">
            <InfoIcon />
            <div>
                <AlertTitle>Default</AlertTitle>
                <AlertDescription>This is a default alert message.</AlertDescription>
            </div>
        </Alert>
        <Alert variant="success">
            <CheckCircleIcon />
            <div>
                <AlertTitle>Success</AlertTitle>
                <AlertDescription>Your changes have been saved successfully.</AlertDescription>
            </div>
        </Alert>
        <Alert variant="warning">
            <AlertTriangleIcon />
            <div>
                <AlertTitle>Warning</AlertTitle>
                <AlertDescription>Your session is about to expire.</AlertDescription>
            </div>
        </Alert>
        <Alert variant="destructive">
            <XCircleIcon />
            <div>
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>Something went wrong. Please try again.</AlertDescription>
            </div>
        </Alert>
    </div>
);

export const WithoutIcon: Story = () => (
    <Alert>
        <AlertTitle>Note</AlertTitle>
        <AlertDescription>This is an alert without an icon.</AlertDescription>
    </Alert>
);
