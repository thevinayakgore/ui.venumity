"use client";
import * as React from "react";
import { Calendar } from "./index";

export default function MultipleDatesMonStart() {
  const [dates, setDates] = React.useState<Date[]>([
    new Date(2026, 11, 5),
    new Date(2026, 11, 18),
    new Date(2026, 11, 25),
  ]);

  return (
    <Calendar
      mode="multiple"
      weekStartsOn={1}
      selected={dates}
      onSelect={setDates}
      defaultMonth={new Date(2026, 11, 1)}
    />
  );
}
