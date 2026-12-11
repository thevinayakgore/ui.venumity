"use client";
import * as React from "react";
import { DatePicker } from "./index";

export default function WeekdaysOnly() {
  const [value, setValue] = React.useState<Date | undefined>(
    new Date(2026, 11, 16),
  );

  return (
    <DatePicker
      mode="single"
      value={value}
      weekdays
      onChange={setValue}
      placeholder="Pick a weekday"
    />
  );
}