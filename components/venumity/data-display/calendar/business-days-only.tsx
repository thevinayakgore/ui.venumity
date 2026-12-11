"use client";
import * as React from "react";
import { Calendar, type CalendarEvent } from "./index";

const ANCHOR = new Date(2026, 11, 11);
const EVENTS: CalendarEvent[] = [
  { date: new Date(2026, 11, 11) },
  { date: new Date(2026, 11, 16) },
];

export default function BusinessDaysOnly() {
  const [selected, setSelected] = React.useState<Date | undefined>(
    new Date(2026, 11, 15),
  );

  const isWeekendOrPast = React.useCallback((date: Date) => {
    const day = date.getDay();
    return day === 0 || day === 6 || date.getTime() < ANCHOR.getTime();
  }, []);

  return (
    <Calendar
      mode="single"
      events={EVENTS}
      selected={selected}
      onSelect={setSelected}
      disabled={isWeekendOrPast}
      defaultMonth={new Date(2026, 11, 1)}
    />
  );
}