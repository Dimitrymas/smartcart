import type { Story } from "@ladle/react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";
import { Button } from "./button";
import { Input } from "./input";
import { Label } from "./label";

export const Default: Story = () => (
    <Card className="w-[350px]">
        <CardHeader>
            <CardTitle>Card Title</CardTitle>
            <CardDescription>Card description goes here.</CardDescription>
        </CardHeader>
        <CardContent>
            <p className="text-sm text-gray-600">This is the card content.</p>
        </CardContent>
    </Card>
);

export const WithFooter: Story = () => (
    <Card className="w-[350px]">
        <CardHeader>
            <CardTitle>Create project</CardTitle>
            <CardDescription>Deploy your new project in one-click.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" placeholder="Project name" />
                </div>
            </div>
        </CardContent>
        <CardFooter>
            <Button variant="outline">Cancel</Button>
            <Button>Deploy</Button>
        </CardFooter>
    </Card>
);

export const SimpleCard: Story = () => (
    <Card className="w-[350px]">
        <CardContent>
            <p className="text-sm text-gray-600">
                A simple card with just content, no header or footer.
            </p>
        </CardContent>
    </Card>
);

export const MultipleCards: Story = () => (
    <div className="grid grid-cols-2 gap-4">
        <Card>
            <CardHeader>
                <CardTitle>Total Revenue</CardTitle>
                <CardDescription>+20.1% from last month</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-2xl font-bold">$45,231.89</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Subscriptions</CardTitle>
                <CardDescription>+180.1% from last month</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-2xl font-bold">+2350</p>
            </CardContent>
        </Card>
    </div>
);
