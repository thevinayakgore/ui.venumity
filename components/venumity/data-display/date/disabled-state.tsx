"use client";
import * as React from "react";
import { DatePicker } from "./index";

export default function DisabledState() {
  const [value, setValue] = React.useState<Date | undefined>(
    new Date(2026, 11, 11),
  );

  return (
    <DatePicker
      disabled
      mode="single"
      value={value}
      onChange={setValue}
      placeholder="Disabled picker"
    />
  );
}
