
"use client";
import * as React from "react";
import { DatePicker, type DateRange } from "./index";

export default function DateRangePicker() {
  const [value, setValue] = React.useState<DateRange | undefined>({
    from: new Date(2026, 11, 14),
    to: new Date(2026, 11, 20),
  });

  return (
    <DatePicker
      mode="range"
      value={value}
      onChange={setValue}
      placeholder="Select date range"
    />
  );
}