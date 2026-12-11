"use client";
import * as React from "react";
import { Calendar } from "./index";

export default function ControlledJumpToday() {
  const [month, setMonth] = React.useState<Date>(new Date(2026, 11, 1));
  const [selected, setSelected] = React.useState<Date | undefined>(
    new Date(2026, 11, 11),
  );

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={() => {
          const now = new Date();
          setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
          setSelected(now);
        }}
        className="rounded-sm border border-border bg-background px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-foreground/5"
      >
        Today
      </button>
      <Calendar
        mode="single"
        month={month}
        selected={selected}
        onSelect={setSelected}
        onMonthChange={setMonth}
      />
    </div>
  );
}