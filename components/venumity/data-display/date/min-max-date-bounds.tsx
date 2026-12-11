"use client";
import * as React from "react";
import { DatePicker } from "./index";

const MIN_DATE = new Date(2026, 11, 3);
const MAX_DATE = new Date(2026, 11, 28);

export default function MinMaxDateBounds() {
  const [value, setValue] = React.useState<Date | undefined>(
    new Date(2026, 11, 10),
  );

  return (
    <DatePicker
      mode="single"
      value={value}
      toDate={MAX_DATE}
      onChange={setValue}
      fromDate={MIN_DATE}
      placeholder="Bounded date"
    />
  );
}