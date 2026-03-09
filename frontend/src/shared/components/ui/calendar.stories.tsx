import type { Story } from "@ladle/react";
import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { Calendar } from "./calendar";

export const Default: Story = () => {
    const [date, setDate] = useState<Date | undefined>(new Date());
    return (
        <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-md border" />
    );
};

export const Range: Story = () => {
    const [range, setRange] = useState<DateRange | undefined>(undefined);
    return (
        <Calendar
            mode="range"
            selected={range}
            onSelect={setRange}
            className="rounded-md border"
            numberOfMonths={2}
        />
    );
};

export const Multiple: Story = () => {
    const [dates, setDates] = useState<Date[] | undefined>([]);
    return (
        <Calendar
            mode="multiple"
            selected={dates}
            onSelect={setDates}
            className="rounded-md border"
        />
    );
};

export const WithDropdowns: Story = () => {
    const [date, setDate] = useState<Date | undefined>(new Date());
    return (
        <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            captionLayout="dropdown"
            className="rounded-md border"
        />
    );
};
