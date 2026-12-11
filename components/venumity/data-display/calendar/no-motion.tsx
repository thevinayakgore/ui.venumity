"use client";
import * as React from "react";
import { Calendar, type CalendarEvent } from "./index";

const EVENTS: CalendarEvent[] = [
  { date: new Date(2026, 11, 11) },
  { date: new Date(2026, 11, 22) },
];

export default function InstantZeroMotion() {
  const [dates, setDates] = React.useState<Date[]>([
    new Date(2026, 11, 2),
    new Date(2026, 11, 10),
  ]);

  return (
    <Calendar
      mode="multiple"
      events={EVENTS}
      animated={false}
      selected={dates}
      onSelect={setDates}
      defaultMonth={new Date(2026, 11, 1)}
    />
  );
}