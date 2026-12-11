"use client";
import * as React from "react";
import { Calendar, type DateRange } from "./index";

const ANCHOR = new Date(2026, 11, 11);

function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export default function RangeQuickPresets() {
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: new Date(2026, 11, 7),
    to: new Date(2026, 11, 13),
  });

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex flex-wrap gap-1.5">
        {[
          { label: "7d", value: { from: ANCHOR, to: addDays(ANCHOR, 6) } },
          { label: "14d", value: { from: ANCHOR, to: addDays(ANCHOR, 13) } },
          { label: "Clear", value: undefined },
        ].map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => setRange(preset.value)}
            className="rounded-sm border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
          >
            {preset.label}
          </button>
        ))}
      </div>
      <Calendar
        mode="range"
        selected={range}
        onSelect={setRange}
        defaultMonth={new Date(2026, 11, 1)}
      />
    </div>
  );
}
