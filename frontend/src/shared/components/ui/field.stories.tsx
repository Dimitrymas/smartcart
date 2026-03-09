import type { Story } from "@ladle/react";
import {
    Field,
    FieldLabel,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldSet,
    FieldLegend,
} from "./field";
import { Input } from "./input";

export const Default: Story = () => (
    <Field>
        <FieldLabel htmlFor="name">Name</FieldLabel>
        <Input id="name" placeholder="Enter your name" />
    </Field>
);

export const WithDescription: Story = () => (
    <Field>
        <FieldLabel htmlFor="email">Email</FieldLabel>
        <Input id="email" type="email" placeholder="Enter your email" />
        <FieldDescription>We'll never share your email with anyone else.</FieldDescription>
    </Field>
);

export const WithError: Story = () => (
    <Field data-invalid="true">
        <FieldLabel htmlFor="password">Password</FieldLabel>
        <Input id="password" type="password" aria-invalid="true" />
        <FieldError>Password must be at least 8 characters long.</FieldError>
    </Field>
);

export const Horizontal: Story = () => (
    <Field orientation="horizontal">
        <FieldLabel htmlFor="username">Username</FieldLabel>
        <Input id="username" placeholder="Enter username" />
    </Field>
);

export const FieldGroupExample: Story = () => (
    <FieldGroup>
        <Field>
            <FieldLabel htmlFor="first">First Name</FieldLabel>
            <Input id="first" placeholder="John" />
        </Field>
        <Field>
            <FieldLabel htmlFor="last">Last Name</FieldLabel>
            <Input id="last" placeholder="Doe" />
        </Field>
    </FieldGroup>
);

export const FieldSetExample: Story = () => (
    <FieldSet>
        <FieldLegend>Personal Information</FieldLegend>
        <FieldDescription>Please fill in your personal details.</FieldDescription>
        <Field>
            <FieldLabel htmlFor="fullname">Full Name</FieldLabel>
            <Input id="fullname" placeholder="John Doe" />
        </Field>
        <Field>
            <FieldLabel htmlFor="email2">Email</FieldLabel>
            <Input id="email2" type="email" placeholder="john@example.com" />
        </Field>
    </FieldSet>
);
