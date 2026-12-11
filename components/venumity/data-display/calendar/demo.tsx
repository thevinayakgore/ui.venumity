"use client";
import * as React from "react";
import { Calendar, type CalendarEvent, type DateRange } from "./index";

const EVENTS: CalendarEvent[] = [
  { date: new Date(2026, 11, 11) },
  { date: new Date(2026, 11, 16) },
  { date: new Date(2026, 11, 22) },
];

const BOOKED_DATES = [
  new Date(2026, 11, 8),
  new Date(2026, 11, 9),
  new Date(2026, 11, 24),
];

function formatDate(date?: Date): string {
  if (!date) return "None";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatRange(range?: DateRange): string {
  if (!range?.from) return "None";
  if (!range.to) return formatDate(range.from);
  return `${formatDate(range.from)} – ${formatDate(range.to)}`;
}

export default function CalendarDemo() {
  const [singleDate, setSingleDate] = React.useState<Date | undefined>(
    new Date(2026, 11, 11),
  );
  const [bookingRange, setBookingRange] = React.useState<DateRange | undefined>(
    {
      from: new Date(2026, 11, 14),
      to: new Date(2026, 11, 18),
    },
  );
  const [weekStartsOn, setWeekStartsOn] = React.useState<0 | 1>(0);
  const [revealEffect, setRevealEffect] = React.useState<
    "blur-scale" | "blur-slide"
  >("blur-scale");

  const isWeekend = React.useCallback((date: Date) => {
    const day = date.getDay();
    return day === 0 || day === 6;
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-10 lg:gap-20 p-5 md:p-10">
      <div className="flex flex-col items-start gap-3">
        <div className="flex w-full items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-medium text-foreground">
              1. Events & Schedule Picker
            </h2>
            <p className="text-xs text-muted-foreground">
              Selected : {formatDate(singleDate)}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setWeekStartsOn((w) => (w === 0 ? 1 : 0))}
              className="rounded-sm border border-border bg-background px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
            >
              {weekStartsOn === 0 ? "Sun start" : "Mon start"}
            </button>
            <button
              type="button"
              onClick={() =>
                setRevealEffect((r) =>
                  r === "blur-scale" ? "blur-slide" : "blur-scale",
                )
              }
              className="rounded-sm border border-border bg-background px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
            >
              {revealEffect}
            </button>
          </div>
        </div>

        <Calendar
          mode="single"
          events={EVENTS}
          selected={singleDate}
          onSelect={setSingleDate}
          weekStartsOn={weekStartsOn}
          revealEffect={revealEffect}
          defaultMonth={new Date(2026, 11, 1)}
        />
      </div>

      <div className="flex flex-col items-start gap-3">
        <div className="flex w-full items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-medium text-foreground">
              2. Date Range & Booking
            </h2>
            <p className="text-xs text-muted-foreground">
              Range : {formatRange(bookingRange)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBookingRange(undefined)}
            className="rounded-sm border border-border bg-background px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
          >
            Reset
          </button>
        </div>

        <Calendar
          mode="range"
          disabled={isWeekend}
          selected={bookingRange}
          bookedDates={BOOKED_DATES}
          onSelect={setBookingRange}
          defaultMonth={new Date(2026, 11, 1)}
        />
      </div>
    </div>
  );
}
