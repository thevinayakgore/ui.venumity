"use client";
import * as React from "react";
import { Calendar, type CalendarEvent } from "./index";

const EVENTS: CalendarEvent[] = [
  { date: new Date(2026, 11, 11) },
  { date: new Date(2026, 11, 16) },
  { date: new Date(2026, 11, 22) },
];

export default function SingleDateEvents() {
  const [selected, setSelected] = React.useState<Date | undefined>(
    new Date(2026, 11, 11),
  );

  return (
    <Calendar
      mode="single"
      events={EVENTS}
      selected={selected}
      onSelect={setSelected}
      defaultMonth={new Date(2026, 11, 1)}
    />
  );
}
