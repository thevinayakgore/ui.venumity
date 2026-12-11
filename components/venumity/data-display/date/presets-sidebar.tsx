"use client";
import * as React from "react";
import { DatePicker } from "./index";

export default function WithoutPresetsSidebar() {
  const [value, setValue] = React.useState<Date | undefined>(
    new Date(2026, 11, 15),
  );

  return (
    <DatePicker
      preset
      mode="single"
      value={value}
      onChange={setValue}
      placeholder="Calendar only"
    />
  );
}
