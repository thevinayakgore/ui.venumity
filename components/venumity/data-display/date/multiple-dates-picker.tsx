"use client";
import * as React from "react";
import { DatePicker } from "./index";

export default function MultipleDatesPicker() {
  const [value, setValue] = React.useState<Date[]>([
    new Date(2026, 11, 5),
    new Date(2026, 11, 18),
  ]);

  return (
    <DatePicker
    value={value}
      mode="multiple"
      onChange={setValue}
      placeholder="Pick multiple dates"
    />
  );
}