"use client";
import * as React from "react";
import { DatePicker, type DatePreset, type DateRange } from "./index";

const SPRINT_PRESETS: DatePreset[] = [
  {
    label: "This week",
    getValue: () => ({
      from: new Date(2026, 11, 7),
      to: new Date(2026, 11, 13),
    }),
  },
  {
    label: "Next 7 days",
    getValue: () => ({
      from: new Date(2026, 11, 11),
      to: new Date(2026, 11, 18),
    }),
  },
  {
    label: "Year-end",
    getValue: () => ({
      from: new Date(2026, 11, 20),
      to: new Date(2026, 11, 31),
    }),
  },
];

export default function CustomRangePresets() {
  const [value, setValue] = React.useState<DateRange | undefined>({
    from: new Date(2026, 11, 11),
    to: new Date(2026, 11, 17),
  });

  return (
    <DatePicker
      mode="range"
      value={value}
      onChange={setValue}
      preset={SPRINT_PRESETS}
      placeholder="Select sprint range"
    />
  );
}