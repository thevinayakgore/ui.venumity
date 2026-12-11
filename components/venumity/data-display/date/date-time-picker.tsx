
"use client";
import * as React from "react";
import { DatePicker } from "./index";

export default function DateTimePicker() {
  const [value, setValue] = React.useState<Date | undefined>(
    new Date(2026, 11, 11, 14, 30),
  );

  return (
    <DatePicker
      dateTime
      mode="single"
      value={value}
      onChange={setValue}
      placeholder="Pick date & time"
    />
  );
}