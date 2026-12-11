"use client";
import * as React from "react";
import { Calendar } from "./index";

const MIN_DATE = new Date(2026, 11, 4).getTime();
const MAX_DATE = new Date(2026, 11, 27).getTime();

export default function MinMaxDateWindow() {
  const [selected, setSelected] = React.useState<Date | undefined>(
    new Date(2026, 11, 10),
  );

  const isOutsideWindow = React.useCallback((date: Date) => {
    const t = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    ).getTime();
    return t < MIN_DATE || t > MAX_DATE;
  }, []);

  return (
    <Calendar
      mode="single"
      selected={selected}
      onSelect={setSelected}
      disabled={isOutsideWindow}
      defaultMonth={new Date(2026, 11, 1)}
    />
  );
}