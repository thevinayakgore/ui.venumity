"use client";
import * as React from "react";
import { Calendar, type DateRange } from "./index";

const RESERVED_RANGE: DateRange = {
  from: new Date(2026, 11, 8),
  to: new Date(2026, 11, 12),
};

export default function ReservedDatesRange() {
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: new Date(2026, 11, 2),
    to: new Date(2026, 11, 5),
  });

  return (
    <Calendar
      mode="range"
      selected={range}
      onSelect={setRange}
      reserved={RESERVED_RANGE}
      defaultMonth={new Date(2026, 11, 1)}
    />
  );
}