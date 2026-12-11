"use client";
import * as React from "react";
import { DatePicker, type DateRange } from "./index";

export default function MondayWeekStart() {
  const [value, setValue] = React.useState<DateRange | undefined>({
    from: new Date(2026, 11, 7),
    to: new Date(2026, 11, 13),
  });

  return (
    <DatePicker
      mode="range"
      value={value}
      weekStartsOn={1}
      onChange={setValue}
      placeholder="Mon–Sun range"
    />
  );
}