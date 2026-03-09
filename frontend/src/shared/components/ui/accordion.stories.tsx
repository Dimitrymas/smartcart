import type { Story } from "@ladle/react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion";

export const Default: Story = () => (
    <Accordion type="single" collapsible className="w-full max-w-md">
        <AccordionItem value="item-1">
            <AccordionTrigger>Is it accessible?</AccordionTrigger>
            <AccordionContent>Yes. It adheres to the WAI-ARIA design pattern.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-2">
            <AccordionTrigger>Is it styled?</AccordionTrigger>
            <AccordionContent>
                Yes. It comes with default styles that matches the other components aesthetic.
            </AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-3">
            <AccordionTrigger>Is it animated?</AccordionTrigger>
            <AccordionContent>
                Yes. It is animated by default, but you can disable it if you prefer.
            </AccordionContent>
        </AccordionItem>
    </Accordion>
);

export const Multiple: Story = () => (
    <Accordion type="multiple" className="w-full max-w-md">
        <AccordionItem value="item-1">
            <AccordionTrigger>First section</AccordionTrigger>
            <AccordionContent>Content for the first section.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-2">
            <AccordionTrigger>Second section</AccordionTrigger>
            <AccordionContent>Content for the second section.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-3">
            <AccordionTrigger>Third section</AccordionTrigger>
            <AccordionContent>Content for the third section.</AccordionContent>
        </AccordionItem>
    </Accordion>
);

export const DefaultOpen: Story = () => (
    <Accordion type="single" collapsible defaultValue="item-2" className="w-full max-w-md">
        <AccordionItem value="item-1">
            <AccordionTrigger>Section 1</AccordionTrigger>
            <AccordionContent>Content 1</AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-2">
            <AccordionTrigger>Section 2 (Default Open)</AccordionTrigger>
            <AccordionContent>This section is open by default.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-3">
            <AccordionTrigger>Section 3</AccordionTrigger>
            <AccordionContent>Content 3</AccordionContent>
        </AccordionItem>
    </Accordion>
);
