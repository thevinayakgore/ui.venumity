
"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
import {
  Calendar,
  type CalendarLockValue,
  type DateRange,
} from "../calendar";
import { Calendar as CalendarIcon, RotateCcw } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

export type { DateRange, CalendarLockValue };

/* ─── Types ─────────────────────────────────────────────────── */

export interface DatePreset {
  label: string;
  getValue: () => Date | DateRange | Date[];
}

export type DatePickerMode = "single" | "range" | "multiple";

interface DatePickerBaseProps {
  /** Selection mode. Default "single". */
  mode?: DatePickerMode;
  /** Placeholder text in the trigger when no date is selected. */
  placeholder?: string;
  /** Disabled state. */
  disabled?: boolean;
  /** Return true to disable specific dates. */
  dateDisabled?: (date: Date) => boolean;
  /** 0 = Sunday, 1 = Monday. Default 0. */
  weekStartsOn?: 0 | 1;
  /** Earliest selectable date. */
  fromDate?: Date;
  /** Latest selectable date. */
  toDate?: Date;
  /** Show preset quick-selection buttons. Pass an array to customize or `true` for defaults. Default `false`. */
  preset?: boolean | DatePreset[];
  /** Show a reset button to clear the current selection when a value is set. Default `false`. */
  reset?: boolean;
  /** Show time picker (hours + minutes) inside the date trigger. */
  dateTime?: boolean;
  /** Lock navigation and visible dates to a year (`"2026"`) or month + year (`["Jan", "2026"]`). */
  lock?: CalendarLockValue;
  /** Hide Saturday and Sunday dates and keep only weekday dates visible. Default `false`. */
  weekdays?: boolean;
  /** Enable month and year quick-nav pickers in the calendar. Default `true`. */
  monthYear?: boolean;
  /** Toggle motion animations. Default `true`. */
  animated?: boolean;
  /** Additional class name for the root wrapper. */
  className?: string;
}

interface DatePickerSingleProps extends DatePickerBaseProps {
  mode?: "single";
  value?: Date;
  defaultValue?: Date;
  onChange?: (value: Date | undefined) => void;
}

interface DatePickerRangeProps extends DatePickerBaseProps {
  mode: "range";
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (value: DateRange | undefined) => void;
}

interface DatePickerMultipleProps extends DatePickerBaseProps {
  mode: "multiple";
  value?: Date[];
  defaultValue?: Date[];
  onChange?: (value: Date[]) => void;
}

export type DatePickerProps =
  | DatePickerSingleProps
  | DatePickerRangeProps
  | DatePickerMultipleProps;

/* ─── Constants ─────────────────────────────────────────────── */

const VENUMITY_EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/* ─── Date Helpers ──────────────────────────────────────────── */

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function isBefore(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() < startOfDay(b).getTime();
}

function formatDate(d: Date): string {
  return `${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

function formatShortDate(d: Date): string {
  return `${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}`;
}

function formatDateRange(range: DateRange): string {
  if (range.from && range.to) {
    return `${formatShortDate(range.from)} – ${formatShortDate(range.to)}`;
  }
  if (range.from) return formatDate(range.from);
  return "";
}

function formatMultipleDates(dates: Date[]): string {
  if (dates.length === 0) return "";
  if (dates.length === 1) return formatDate(dates[0]);
  return `${dates.length} dates selected`;
}

function buildDefaultPresets(mode: DatePickerMode): DatePreset[] {
  const today = startOfDay(new Date());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (mode === "multiple") {
    return [
      { label: "Today", getValue: () => [today] },
      { label: "Tomorrow", getValue: () => [tomorrow] },
      { label: "Yesterday", getValue: () => [yesterday] },
    ];
  }

  if (mode === "single") {
    return [
      { label: "Today", getValue: () => today },
      { label: "Tomorrow", getValue: () => tomorrow },
      { label: "Yesterday", getValue: () => yesterday },
    ];
  }

  return [
    {
      label: "Today",
      getValue: () => ({ from: today, to: today }),
    },
    {
      label: "Last 7 days",
      getValue: () => {
        const from = new Date(today);
        from.setDate(from.getDate() - 6);
        return { from, to: today };
      },
    },
    {
      label: "Last 30 days",
      getValue: () => {
        const from = new Date(today);
        from.setDate(from.getDate() - 29);
        return { from, to: today };
      },
    },
    {
      label: "This month",
      getValue: () => {
        const from = new Date(today.getFullYear(), today.getMonth(), 1);
        const to = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        return { from, to };
      },
    },
  ];
}

/* ─── Time Picker Sub-component ─────────────────────────────── */

function TimePicker({
  value,
  disabled = false,
  onChange,
}: {
  value: Date;
  disabled?: boolean;
  onChange: (date: Date) => void;
}) {
  const [hoursText, setHoursText] = React.useState(() =>
    String(value.getHours()).padStart(2, "0"),
  );
  const [minutesText, setMinutesText] = React.useState(() =>
    String(value.getMinutes()).padStart(2, "0"),
  );

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setHoursText(String(value.getHours()).padStart(2, "0"));
      setMinutesText(String(value.getMinutes()).padStart(2, "0"));
    }, 300);
    return () => clearTimeout(timer);
  }, [value]);

  function applyHours(nextHours: number) {
    const wrapped = ((nextHours % 24) + 24) % 24;
    setHoursText(String(wrapped).padStart(2, "0"));
    const next = new Date(value);
    next.setHours(wrapped, value.getMinutes(), 0, 0);
    onChange(next);
  }

  function applyMinutes(nextMinutes: number) {
    const wrapped = ((nextMinutes % 60) + 60) % 60;
    setMinutesText(String(wrapped).padStart(2, "0"));
    const next = new Date(value);
    next.setMinutes(wrapped, 0, 0);
    onChange(next);
  }

  function commitHours(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 2);
    if (digits === "") {
      setHoursText("");
      return;
    }
    applyHours(Math.min(23, Math.max(0, Number(digits))));
  }

  function commitMinutes(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 2);
    if (digits === "") {
      setMinutesText("");
      return;
    }
    applyMinutes(Math.min(59, Math.max(0, Number(digits))));
  }

  const inputClasses = cn(
    "w-10 h-8 rounded-sm border border-border bg-background text-center text-xs font-medium text-foreground tabular-nums shadow-sm",
    "disabled:pointer-events-none disabled:opacity-40",
    "appearance-none outline-hidden",
  );

  return (
    <div
      data-slot="date-picker-time"
      className="flex shrink-0 items-center gap-1 text-xs text-foreground"
    >
      <input
        type="text"
        inputMode="numeric"
        aria-label="Hours"
        disabled={disabled}
        value={hoursText}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
          setHoursText(digits);
          if (digits !== "") {
            const parsed = Math.min(23, Math.max(0, Number(digits)));
            const next = new Date(value);
            next.setHours(parsed, value.getMinutes(), 0, 0);
            onChange(next);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            const current =
              hoursText === "" ? value.getHours() : Number(hoursText);
            applyHours(current + (e.key === "ArrowUp" ? 1 : -1));
          }
        }}
        onBlur={() => {
          if (hoursText === "") {
            commitHours("0");
          } else {
            commitHours(hoursText);
          }
        }}
        className={inputClasses}
      />
      <span className="font-semibold text-muted-foreground">:</span>
      <input
        type="text"
        inputMode="numeric"
        aria-label="Minutes"
        disabled={disabled}
        value={minutesText}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, 2);
          setMinutesText(digits);
          if (digits !== "") {
            const parsed = Math.min(59, Math.max(0, Number(digits)));
            const next = new Date(value);
            next.setMinutes(parsed, 0, 0);
            onChange(next);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            const current =
              minutesText === "" ? value.getMinutes() : Number(minutesText);
            applyMinutes(current + (e.key === "ArrowUp" ? 1 : -1));
          }
        }}
        onBlur={() => {
          if (minutesText === "") {
            commitMinutes("0");
          } else {
            commitMinutes(minutesText);
          }
        }}
        className={inputClasses}
      />
    </div>
  );
}

/* ─── DatePicker ────────────────────────────────────────────── */

function DatePickerInner(props: DatePickerProps) {
  const {
    mode = "single",
    placeholder = "Pick a date",
    toDate,
    fromDate,
    className,
    dateDisabled,
    weekStartsOn = 0,
    dateTime = false,
    lock,
    weekdays = false,
    monthYear = true,
    animated = true,
    preset: presetProp = false,
    reset = false,
    disabled: isDisabled = false,
  } = props as DatePickerBaseProps;

  const {
    value: controlledValue,
    defaultValue,
    onChange,
  } = props as {
    value?: Date | DateRange | Date[];
    defaultValue?: Date | DateRange | Date[];
    onChange?: (value: Date | DateRange | Date[] | undefined) => void;
  };

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const systemReducedMotion = useReducedMotion();
  const shouldReduceMotion = !animated || Boolean(systemReducedMotion);

  const [open, setOpen] = React.useState(false);

  const isControlled = "value" in props;

  const [internalSingle, setInternalSingle] = React.useState<Date | undefined>(
    mode === "single" ? (defaultValue as Date | undefined) : undefined,
  );
  const [internalRange, setInternalRange] = React.useState<
    DateRange | undefined
  >(mode === "range" ? (defaultValue as DateRange | undefined) : undefined);
  const [internalMultiple, setInternalMultiple] = React.useState<Date[]>(
    mode === "multiple" ? ((defaultValue as Date[] | undefined) ?? []) : [],
  );

  const currentSingle =
    mode === "single"
      ? ((isControlled ? controlledValue : internalSingle) as Date | undefined)
      : undefined;

  const currentRange =
    mode === "range"
      ? ((isControlled ? controlledValue : internalRange) as
          | DateRange
          | undefined)
      : undefined;

  const rawMultiple =
    mode === "multiple" &&
    Array.isArray(isControlled ? controlledValue : internalMultiple)
      ? ((isControlled ? controlledValue : internalMultiple) as Date[])
      : undefined;

  const currentMultiple = React.useMemo(() => rawMultiple ?? [], [rawMultiple]);

  const [displayMonth, setDisplayMonth] = React.useState<Date>(() => {
    if (mode === "single" && currentSingle) return startOfDay(currentSingle);
    if (mode === "range" && currentRange?.from)
      return startOfDay(currentRange.from);
    if (mode === "multiple" && currentMultiple.length > 0)
      return startOfDay(currentMultiple[0]);
    if (fromDate) return startOfDay(fromDate);
    return startOfDay(new Date());
  });

  const [controlledSync, setControlledSync] = React.useState({
    mode,
    value: controlledValue,
  });
  if (
    controlledSync.mode !== mode ||
    controlledSync.value !== controlledValue
  ) {
    setControlledSync({ mode, value: controlledValue });
    if (mode === "single" && controlledValue) {
      setDisplayMonth(startOfDay(controlledValue as Date));
    } else if (mode === "range" && (controlledValue as DateRange)?.from) {
      setDisplayMonth(startOfDay((controlledValue as DateRange).from!));
    } else if (mode === "multiple" && (controlledValue as Date[])?.length > 0) {
      setDisplayMonth(startOfDay((controlledValue as Date[])[0]));
    }
  }

  const [selectedTime, setSelectedTime] = React.useState<Date>(() => {
    if (mode === "single" && currentSingle) return new Date(currentSingle);
    return new Date();
  });

  const [timeSync, setTimeSync] = React.useState({
    dateTime,
    mode,
    value: currentSingle,
  });
  if (
    timeSync.dateTime !== dateTime ||
    timeSync.mode !== mode ||
    timeSync.value !== currentSingle
  ) {
    setTimeSync({ dateTime, mode, value: currentSingle });
    if (dateTime && mode === "single" && currentSingle) {
      setSelectedTime(new Date(currentSingle));
    }
  }

  React.useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function commit(value: Date | DateRange | Date[] | undefined) {
    if (!isControlled) {
      if (mode === "single") setInternalSingle(value as Date | undefined);
      else if (mode === "range")
        setInternalRange(value as DateRange | undefined);
      else setInternalMultiple((value as Date[]) ?? []);
    }
    onChange?.(value);
  }

  function isDateDisabled(date: Date): boolean {
    if (fromDate && isBefore(date, startOfDay(fromDate))) return true;
    if (toDate && isBefore(startOfDay(toDate), date)) return true;
    return dateDisabled?.(date) ?? false;
  }

  function handleCalendarSelect(value: Date | Date[] | DateRange | undefined) {
    if (mode === "single") {
      let next = value as Date | undefined;
      if (next && dateTime) {
        const merged = new Date(next);
        merged.setHours(
          selectedTime.getHours(),
          selectedTime.getMinutes(),
          0,
          0,
        );
        next = merged;
      }
      commit(next);
      if (next && !dateTime) setOpen(false);
      return;
    }

    if (mode === "multiple") {
      commit((value as Date[]) ?? []);
      return;
    }

    const next = value as DateRange | undefined;
    commit(next);
    if (next?.from && next?.to) setOpen(false);
  }

  function handlePreset(preset: DatePreset) {
    const val = preset.getValue();
    if (mode === "single") {
      const d = val as Date;
      if (dateTime && d) {
        const merged = new Date(d);
        merged.setHours(
          selectedTime.getHours(),
          selectedTime.getMinutes(),
          0,
          0,
        );
        commit(merged);
      } else {
        commit(d);
      }
    } else if (mode === "range") {
      commit(val as DateRange);
    } else {
      commit(Array.isArray(val) ? val : [val as Date]);
    }
    setOpen(false);
  }

  function clearSelection() {
    commit(mode === "multiple" ? [] : undefined);
  }

  const showPresets = Boolean(presetProp);
  const presets: DatePreset[] = React.useMemo(
    () => (Array.isArray(presetProp) ? presetProp : buildDefaultPresets(mode)),
    [presetProp, mode],
  );

  const triggerLabel = React.useMemo(() => {
    if (mode === "single") {
      return currentSingle ? formatDate(currentSingle) : null;
    }
    if (mode === "range") {
      return currentRange?.from ? formatDateRange(currentRange) : null;
    }
    return currentMultiple.length > 0
      ? formatMultipleDates(currentMultiple)
      : null;
  }, [mode, currentSingle, currentRange, currentMultiple]);

  const calendarSelected =
    mode === "single"
      ? currentSingle
      : mode === "range"
        ? currentRange
        : currentMultiple;

  const calendarNode =
    mode === "single" ? (
      <Calendar
        mode="single"
        lock={lock}
        weekdays={weekdays}
        noShell={!showPresets}
        animated={animated}
        quickNav={monthYear}
        month={displayMonth}
        disabled={isDateDisabled}
        weekStartsOn={weekStartsOn}
        onMonthChange={setDisplayMonth}
        onSelect={handleCalendarSelect}
        selected={calendarSelected as Date | undefined}
        className={cn(
          showPresets && "max-w-none border-0 bg-transparent p-0 shadow-none",
        )}
      />
    ) : mode === "range" ? (
      <Calendar
        mode="range"
        lock={lock}
        weekdays={weekdays}
        noShell={!showPresets}
        animated={animated}
        quickNav={monthYear}
        month={displayMonth}
        disabled={isDateDisabled}
        weekStartsOn={weekStartsOn}
        onMonthChange={setDisplayMonth}
        onSelect={handleCalendarSelect}
        selected={calendarSelected as DateRange | undefined}
        className={cn(
          showPresets && "max-w-none border-0 bg-transparent p-0 shadow-none",
        )}
      />
    ) : (
      <Calendar
        mode="multiple"
        lock={lock}
        weekdays={weekdays}
        noShell={!showPresets}
        animated={animated}
        month={displayMonth}
        quickNav={monthYear}
        disabled={isDateDisabled}
        weekStartsOn={weekStartsOn}
        onSelect={handleCalendarSelect}
        onMonthChange={setDisplayMonth}
        selected={calendarSelected as Date[]}
        className={cn(
          showPresets && "max-w-none border-0 bg-transparent p-0 shadow-none",
        )}
      />
    );

  return (
    <div
      ref={rootRef}
      data-slot="date-picker"
      data-mode={mode}
      className={cn("relative inline-flex items-center gap-1.5", className)}
    >
      {/* Trigger in Venumity p-0.5 outer shell */}
      <div
        data-slot="date-picker-trigger-frame"
        className={cn(
          "inline-flex h-10 items-center gap-1 rounded-lg border border-border bg-sidebar p-0.5",
        )}
      >
        <button
          type="button"
          disabled={isDisabled}
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => setOpen((prev) => !prev)}
          className={cn(
            "inline-flex h-8.5 min-w-36 items-center justify-between gap-2.5 rounded-md border border-border bg-background px-3 text-sm font-medium text-foreground shadow-sm",
            "outline-hidden",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            "disabled:pointer-events-none disabled:opacity-40",
          )}
        >
          <span
            className={cn(
              "truncate tabular-nums",
              !triggerLabel && "font-normal text-muted-foreground",
            )}
          >
            {triggerLabel ?? placeholder}
          </span>
          <CalendarIcon
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </button>

        {dateTime ? (
          <TimePicker
            value={selectedTime}
            disabled={isDisabled}
            onChange={(d) => {
              setSelectedTime(d);
              if (currentSingle) {
                const merged = new Date(currentSingle);
                merged.setHours(d.getHours(), d.getMinutes(), 0, 0);
                commit(merged);
              }
            }}
          />
        ) : null}
      </div>

      {reset && triggerLabel ? (
        <button
          type="button"
          aria-label="Reset selection"
          disabled={isDisabled}
          onClick={clearSelection}
          className={cn(
            "flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-sidebar text-muted-foreground",
            "outline-hidden transition-colors duration-150",
            "hover:bg-foreground/5 hover:text-foreground",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            "disabled:pointer-events-none disabled:opacity-40",
          )}
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
        </button>
      ) : null}

      {/* Popover Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Choose date"
            data-slot="date-picker-popover"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 6, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 4, scale: 0.98 }
            }
            transition={{
              duration: shouldReduceMotion ? 0.1 : 0.18,
              ease: VENUMITY_EASE,
            }}
            className={cn(
              "absolute top-full left-0 z-50 mt-2 text-foreground",
              showPresets
                ? "w-100 rounded-2xl border border-border bg-sidebar p-0.75 shadow-lg"
                : "w-80",
            )}
          >
            {showPresets ? (
              <div
                data-slot="date-picker-surface"
                className="rounded-xl border border-border bg-background"
              >
                <div className="flex">
                  <div
                    data-slot="date-picker-presets"
                    className="flex w-25 shrink-0 flex-col gap-0.5 border-r border-border p-1.5"
                  >
                    {presets.map((preset) => (
                      <button
                        type="button"
                        key={preset.label}
                        onClick={() => handlePreset(preset)}
                        className={cn(
                          "rounded-sm px-2 py-1.5 text-left text-xs font-medium text-muted-foreground",
                          "outline-hidden transition-colors duration-150",
                          "hover:bg-foreground/5 hover:text-foreground",
                          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        )}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div className="min-w-0 flex-1 p-2">{calendarNode}</div>
                </div>
              </div>
            ) : (
              <div>{calendarNode}</div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Export ────────────────────────────────────────────────── */

export const DatePicker = DatePickerInner as {
  (props: DatePickerSingleProps): React.ReactElement;
  (props: DatePickerRangeProps): React.ReactElement;
  (props: DatePickerMultipleProps): React.ReactElement;
};