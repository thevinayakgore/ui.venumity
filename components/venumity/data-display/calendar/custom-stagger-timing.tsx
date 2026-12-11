"use client";
import * as React from "react";
import { Calendar } from "./index";

export default function CustomStaggerTiming() {
  const [selected, setSelected] = React.useState<Date | undefined>(
    new Date(2026, 11, 18),
  );

  return (
    <Calendar
      mode="single"
      staggerDelay={0.05}
      selected={selected}
      onSelect={setSelected}
      defaultMonth={new Date(2026, 11, 1)}
    />
  );
}