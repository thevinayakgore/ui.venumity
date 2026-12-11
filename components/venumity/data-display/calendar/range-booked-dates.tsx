"use client";
import * as React from "react";
import { Calendar, type DateRange } from "./index";

const BOOKED = [
  new Date(2026, 11, 8),
  new Date(2026, 11, 9),
  new Date(2026, 11, 24),
];

export default function DateRangeBooked() {
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: new Date(2026, 11, 14),
    to: new Date(2026, 11, 20),
  });

  return (
    <Calendar
      mode="range"
      selected={range}
      onSelect={setRange}
      bookedDates={BOOKED}
      defaultMonth={new Date(2026, 11, 1)}
    />
  );
}
