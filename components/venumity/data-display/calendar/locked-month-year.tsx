"use client";
import * as React from "react";
import { Calendar } from "./index";

export default function LockedMonthYearJump() {
  const [selected, setSelected] = React.useState<Date | undefined>(
    new Date(2026, 11, 21),
  );

  return (
    <Calendar
      mode="single"
      quickNav={false}
      selected={selected}
      onSelect={setSelected}
      lock={["Jan", "2026"]}
      defaultMonth={new Date(2026, 11, 1)}
    />
  );
}