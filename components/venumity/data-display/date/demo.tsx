
"use client";
import * as React from "react";
import { DatePicker, type DatePreset, type DateRange } from "./index";

const RANGE_PRESETS: DatePreset[] = [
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
];

function formatDate(date?: Date, withTime = false): string {
  if (!date) return "None";
  const d = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  if (!withTime) return d;
  const t = date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${d} at ${t}`;
}

function formatRange(range?: DateRange): string {
  if (!range?.from) return "None";
  if (!range.to) return formatDate(range.from);
  return `${formatDate(range.from)} – ${formatDate(range.to)}`;
}

export default function DatePickerDemo() {
  const [showPresets, setShowPresets] = React.useState(true);
  const [scheduleDate, setScheduleDate] = React.useState<Date | undefined>(
    new Date(2026, 11, 11, 10, 30),
  );
  const [sprintRange, setSprintRange] = React.useState<DateRange | undefined>({
    from: new Date(2026, 11, 7),
    to: new Date(2026, 11, 13),
  });

  return (
    <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2 md:gap-10 md:p-10 lg:gap-20">
      <div className="flex flex-col items-start gap-3">
        <div>
          <h2 className="text-sm font-medium text-foreground">
            1. Scheduled Date & Time
          </h2>
          <p className="text-xs text-muted-foreground">
            {formatDate(scheduleDate, true)}
          </p>
        </div>

        <DatePicker
          dateTime
          mode="single"
          value={scheduleDate}
          onChange={setScheduleDate}
          placeholder="Pick date & time"
        />
      </div>

      <div className="flex flex-col items-start gap-3">
        <div className="flex w-full items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-medium text-foreground">
              2. Range with Presets
            </h2>
            <p className="text-xs text-muted-foreground">
              {formatRange(sprintRange)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPresets((p) => !p)}
            className="rounded-sm border border-border bg-background px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
          >
            {showPresets ? "Hide presets" : "Show presets"}
          </button>
        </div>

        <DatePicker
          reset
          mode="range"
          value={sprintRange}
          onChange={setSprintRange}
          placeholder="Select sprint range"
          preset={showPresets ? RANGE_PRESETS : false}
        />
      </div>
    </div>
  );
}