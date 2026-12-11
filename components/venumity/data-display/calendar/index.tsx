"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/* ─── Types ─────────────────────────────────────────────────── */

export type CalendarMode = "single" | "range" | "multiple";
export type CalendarRevealEffect = "blur-scale" | "blur-slide";
export type CalendarLockValue =
  | string
  | number
  | [string | number, string | number]
  | [string | number];

export interface DateRange {
  from?: Date;
  to?: Date;
}

export interface CalendarEvent {
  date: Date;
  label?: string;
}

interface CalendarSharedProps {
  /** Month currently displayed (controlled). */
  month?: Date;
  /** Initial displayed month (uncontrolled). Defaults to today's month. */
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** 0 = Sunday, 1 = Monday. Default 0. */
  weekStartsOn?: 0 | 1;
  /** Return true to disable a date from selection. */
  disabled?: (date: Date) => boolean;
  /** Dates that are unavailable/booked — shown struck-through and disabled. */
  bookedDates?: Date[];
  /** Permanently reserved date(s) or range(s) — always shown with primary range styling. */
  reserved?: Date | DateRange | Array<Date | DateRange>;
  /** Dates with a scheduled-event indicator dot. */
  events?: CalendarEvent[];
  /** Lock navigation and visible scope to a year (`"2026"`) or month + year (`["Jan", "2026"]`). */
  lock?: CalendarLockValue;
  /** Show only weekday columns (`Mo`–`Fr`) and weekday dates (`Mon`–`Fri`), removing Saturday & Sunday. Default false. */
  weekdays?: boolean;
  /** Enables the fast month/year jump view when clicking the header label. Default true. */
  quickNav?: boolean;
  /** Removes the outer shell frame around the calendar. Default false. */
  noShell?: boolean;
  /** Toggle motion animations. Default true. */
  animated?: boolean;
  /** Duration in seconds for each individual date, month, and year item. Default 0.2. */
  itemDuration?: number;
  /** Delay multiplier in seconds (`index * staggerDelay`) per item. Default 0.015. */
  staggerDelay?: number;
  /** Secondary motion paired with blur when rendering dates, months, and years. Default "blur-scale". */
  revealEffect?: CalendarRevealEffect;
  className?: string;
}

interface CalendarSingleProps extends CalendarSharedProps {
  mode?: "single";
  selected?: Date;
  defaultSelected?: Date;
  onSelect?: (date: Date | undefined) => void;
}

interface CalendarMultipleProps extends CalendarSharedProps {
  mode: "multiple";
  selected?: Date[];
  defaultSelected?: Date[];
  onSelect?: (dates: Date[]) => void;
}

interface CalendarRangeProps extends CalendarSharedProps {
  mode: "range";
  selected?: DateRange;
  defaultSelected?: DateRange;
  onSelect?: (range: DateRange | undefined) => void;
}

export type CalendarProps =
  | CalendarSingleProps
  | CalendarMultipleProps
  | CalendarRangeProps;

/* ─── Motion & Date Constants ───────────────────────────────── */

const VENUMITY_EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];
const MOVER_SPRING = {
  type: "spring" as const,
  stiffness: 400,
  damping: 30,
};

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const SHORT_MONTH_NAMES = [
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

const WEEKDAY_LABELS_SUN = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const WEEKDAY_LABELS_MON = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const WEEKDAYS_ONLY_LABELS = ["Mo", "Tu", "We", "Th", "Fr"];

/* ─── Date & Lock Helpers ───────────────────────────────────── */

function parseMonthIndex(raw: string | number): number | null {
  if (typeof raw === "number") {
    if (raw >= 0 && raw <= 11) return raw;
    if (raw >= 1 && raw <= 12) return raw - 1;
    return null;
  }
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return null;

  const numeric = Number(trimmed);
  if (!Number.isNaN(numeric) && Number.isInteger(numeric)) {
    if (numeric >= 0 && numeric <= 11) return numeric;
    if (numeric >= 1 && numeric <= 12) return numeric - 1;
  }

  const shortIdx = SHORT_MONTH_NAMES.findIndex(
    (m) => m.toLowerCase() === trimmed.slice(0, 3),
  );
  if (shortIdx !== -1) return shortIdx;

  const longIdx = MONTH_NAMES.findIndex((m) => m.toLowerCase() === trimmed);
  if (longIdx !== -1) return longIdx;

  return null;
}

function parseYearNumber(raw: string | number): number | null {
  if (typeof raw === "number") {
    return Number.isInteger(raw) ? raw : null;
  }
  const trimmed = raw.trim();
  if (!/^\d{4}$/.test(trimmed)) return null;
  const year = Number(trimmed);
  return Number.isInteger(year) ? year : null;
}

interface ParsedLock {
  lockedMonth?: number;
  lockedYear?: number;
  isMonthYearLocked: boolean;
  isYearLocked: boolean;
}

function resolveLock(lock?: CalendarLockValue): ParsedLock {
  if (lock === undefined || lock === null) {
    return { isMonthYearLocked: false, isYearLocked: false };
  }

  if (Array.isArray(lock)) {
    const first = lock[0];
    const second = lock[1];

    if (first !== undefined && second !== undefined) {
      const monthIdx = parseMonthIndex(first);
      const yearNum = parseYearNumber(second);
      return {
        lockedMonth: monthIdx ?? undefined,
        lockedYear: yearNum ?? undefined,
        isMonthYearLocked: monthIdx !== null && yearNum !== null,
        isYearLocked: monthIdx === null && yearNum !== null,
      };
    }

    if (first !== undefined) {
      const yearNum = parseYearNumber(first);
      return {
        lockedYear: yearNum ?? undefined,
        isMonthYearLocked: false,
        isYearLocked: yearNum !== null,
      };
    }

    return { isMonthYearLocked: false, isYearLocked: false };
  }

  const yearNum = parseYearNumber(lock);
  return {
    lockedYear: yearNum ?? undefined,
    isMonthYearLocked: false,
    isYearLocked: yearNum !== null,
  };
}

function isWeekendDate(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

function isSameDay(a?: Date, b?: Date): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

function isBefore(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() < startOfDay(b).getTime();
}

function isWithinRange(date: Date, range: DateRange): boolean {
  if (!range.from || !range.to) return false;
  const t = startOfDay(date).getTime();
  const from = startOfDay(range.from).getTime();
  const to = startOfDay(range.to).getTime();
  return t > Math.min(from, to) && t < Math.max(from, to);
}

function isDateRangeItem(item: unknown): item is DateRange {
  return (
    typeof item === "object" &&
    item !== null &&
    !(item instanceof Date) &&
    ("from" in item || "to" in item)
  );
}

function normalizeReservedItems(
  reserved?: Date | DateRange | Array<Date | DateRange>,
): Array<Date | DateRange> {
  if (!reserved) return [];
  return Array.isArray(reserved) ? reserved : [reserved];
}

function buildMonthGrid(month: Date, weekStartsOn: 0 | 1): Date[] {
  const firstOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
  const firstWeekday = firstOfMonth.getDay();
  const leading = weekStartsOn === 1 ? (firstWeekday + 6) % 7 : firstWeekday;
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(gridStart.getDate() - leading);

  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    return d;
  });
}

/* ─── Quick-Nav Tooltip ─────────────────────────────────────── */

function QuickNavTooltip({
  label,
  disabled,
  children,
}: {
  label: string;
  disabled?: boolean;
  children: React.ReactElement;
}) {
  if (disabled) return children;

  return (
    <span
      data-slot="calendar-tooltip"
      className="group/tip relative inline-flex"
    >
      {children}
      <span
        role="tooltip"
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute top-full left-1/2 z-20 mt-1.5 -translate-x-1/2 whitespace-nowrap",
          "rounded-sm bg-foreground px-2 py-0.5 text-[11px] font-medium text-background shadow-xs",
          "origin-top scale-95 opacity-0 transition-[opacity,transform] delay-0 duration-150 ease-out",
          "group-hover/tip:scale-100 group-hover/tip:opacity-100 group-hover/tip:delay-200",
          "group-active/tip:opacity-0 group-active/tip:delay-0 group-active/tip:duration-0",
        )}
      >
        {label}
      </span>
    </span>
  );
}

/* ─── <Calendar> ────────────────────────────────────────────── */

export const Calendar = React.forwardRef<HTMLDivElement, CalendarProps>(
  (props, ref) => {
    const {
      mode = "single",
      month: controlledMonth,
      defaultMonth,
      onMonthChange,
      weekStartsOn = 0,
      disabled,
      bookedDates,
      reserved,
      events,
      lock,
      weekdays = false,
      quickNav = true,
      noShell = false,
      animated = true,
      itemDuration = 0.2,
      staggerDelay = 0.015,
      revealEffect = "blur-scale",
      className,
      selected,
      defaultSelected,
      onSelect,
    } = props as CalendarSharedProps & {
      mode?: CalendarMode;
      selected?: Date | Date[] | DateRange;
      defaultSelected?: Date | Date[] | DateRange;
      onSelect?: (
        value: Date | undefined | Date[] | DateRange | undefined,
      ) => void;
    };

    const instanceId = React.useId();
    const systemReducedMotion = useReducedMotion();
    const shouldReduceMotion = !animated || Boolean(systemReducedMotion);

    const parsedLock = React.useMemo(() => resolveLock(lock), [lock]);
    const isQuickNavEnabled =
      quickNav && !parsedLock.isMonthYearLocked && !parsedLock.isYearLocked;

    const today = React.useMemo(() => startOfDay(new Date()), []);

    const clampToLock = React.useCallback(
      (candidate: Date): Date => {
        const base = startOfDay(candidate);
        if (
          parsedLock.isMonthYearLocked &&
          parsedLock.lockedMonth !== undefined &&
          parsedLock.lockedYear !== undefined
        ) {
          return new Date(parsedLock.lockedYear, parsedLock.lockedMonth, 1);
        }
        if (parsedLock.isYearLocked && parsedLock.lockedYear !== undefined) {
          if (base.getFullYear() !== parsedLock.lockedYear) {
            return new Date(parsedLock.lockedYear, base.getMonth(), 1);
          }
        }
        return new Date(base.getFullYear(), base.getMonth(), 1);
      },
      [parsedLock],
    );

    const [internalMonth, setInternalMonth] = React.useState<Date>(() =>
      clampToLock(defaultMonth ?? controlledMonth ?? new Date()),
    );
    const isMonthControlled = controlledMonth !== undefined;
    const displayedMonth = React.useMemo(
      () => clampToLock(isMonthControlled ? controlledMonth : internalMonth),
      [clampToLock, isMonthControlled, controlledMonth, internalMonth],
    );

    const [navView, setNavView] = React.useState<"days" | "months" | "years">(
      "days",
    );
    const [yearAnchor, setYearAnchor] = React.useState<number>(() =>
      displayedMonth.getFullYear(),
    );
    const [hoveredDateKey, setHoveredDateKey] = React.useState<string | null>(
      null,
    );
    const [renderCycle, setRenderCycle] = React.useState<number>(0);

    const triggerItemMotion = React.useCallback(() => {
      setRenderCycle((c) => c + 1);
    }, []);

    function openYearsView() {
      if (!isQuickNavEnabled) return;
      setYearAnchor(displayedMonth.getFullYear());
      setNavView("years");
      triggerItemMotion();
    }

    const dayGridRef = React.useRef<HTMLDivElement | null>(null);
    const pendingFocusDateRef = React.useRef<Date | null>(null);

    React.useEffect(() => {
      if (!pendingFocusDateRef.current) return;
      const iso = pendingFocusDateRef.current.toDateString();
      pendingFocusDateRef.current = null;
      const targetEl = dayGridRef.current?.querySelector<HTMLElement>(
        `[data-date-key="${iso}"]`,
      );
      targetEl?.focus();
    }, [displayedMonth]);

    const setMonth = React.useCallback(
      (next: Date) => {
        const clamped = clampToLock(next);
        setHoveredDateKey(null);
        setRenderCycle((c) => c + 1);
        if (!isMonthControlled) setInternalMonth(clamped);
        onMonthChange?.(clamped);
      },
      [clampToLock, isMonthControlled, onMonthChange],
    );

    const canStepPrev = React.useMemo(() => {
      if (parsedLock.isMonthYearLocked) return false;
      if (parsedLock.isYearLocked && parsedLock.lockedYear !== undefined) {
        return (
          displayedMonth.getFullYear() === parsedLock.lockedYear &&
          displayedMonth.getMonth() > 0
        );
      }
      return true;
    }, [parsedLock, displayedMonth]);

    const canStepNext = React.useMemo(() => {
      if (parsedLock.isMonthYearLocked) return false;
      if (parsedLock.isYearLocked && parsedLock.lockedYear !== undefined) {
        return (
          displayedMonth.getFullYear() === parsedLock.lockedYear &&
          displayedMonth.getMonth() < 11
        );
      }
      return true;
    }, [parsedLock, displayedMonth]);

    const [internalSingle, setInternalSingle] = React.useState<
      Date | undefined
    >(mode === "single" ? (defaultSelected as Date | undefined) : undefined);
    const [internalMultiple, setInternalMultiple] = React.useState<Date[]>(
      mode === "multiple"
        ? ((defaultSelected as Date[] | undefined) ?? [])
        : [],
    );
    const [internalRange, setInternalRange] = React.useState<
      DateRange | undefined
    >(
      mode === "range" ? (defaultSelected as DateRange | undefined) : undefined,
    );

    const isSelectedControlled = selected !== undefined;

    const currentSingle =
      mode === "single"
        ? ((isSelectedControlled ? selected : internalSingle) as
            | Date
            | undefined)
        : undefined;
    const currentMultiple =
      mode === "multiple"
        ? ((isSelectedControlled ? selected : internalMultiple) as Date[])
        : [];
    const currentRange =
      mode === "range"
        ? ((isSelectedControlled ? selected : internalRange) as
            | DateRange
            | undefined)
        : undefined;

    const reservedItems = React.useMemo(
      () => normalizeReservedItems(reserved),
      [reserved],
    );

    const getReservedCellState = React.useCallback(
      (date: Date) => {
        let isStart = false;
        let isEnd = false;
        let isMiddle = false;

        for (const item of reservedItems) {
          if (isDateRangeItem(item)) {
            if (isSameDay(item.from, date)) isStart = true;
            if (isSameDay(item.to, date)) isEnd = true;
            if (isWithinRange(date, item)) isMiddle = true;
          } else if (isSameDay(item, date)) {
            isStart = true;
            isEnd = true;
          }
        }

        const isEndpoint = isStart || isEnd;
        const isReserved = isEndpoint || isMiddle;
        const hasSpan =
          (isStart && isEnd) ||
          (isStart && isMiddle) ||
          (isEnd && isMiddle) ||
          isMiddle;

        return { isReserved, isStart, isEnd, isMiddle, isEndpoint, hasSpan };
      },
      [reservedItems],
    );

    const isBooked = React.useCallback(
      (date: Date): boolean =>
        bookedDates?.some((b) => isSameDay(b, date)) ?? false,
      [bookedDates],
    );

    const isOutsideLock = React.useCallback(
      (date: Date): boolean => {
        if (parsedLock.isMonthYearLocked) {
          return !isSameMonth(date, displayedMonth);
        }
        if (parsedLock.isYearLocked && parsedLock.lockedYear !== undefined) {
          return date.getFullYear() !== parsedLock.lockedYear;
        }
        return false;
      },
      [parsedLock, displayedMonth],
    );

    const isDisabled = React.useCallback(
      (date: Date): boolean => {
        if (isOutsideLock(date)) return true;
        if (weekdays && isWeekendDate(date)) return true;
        if (isBooked(date)) return true;
        return disabled?.(date) ?? false;
      },
      [isOutsideLock, weekdays, isBooked, disabled],
    );

    function eventFor(date: Date): CalendarEvent | undefined {
      return events?.find((e) => isSameDay(e.date, date));
    }

    function handleSelectDay(date: Date) {
      if (isDisabled(date)) return;

      if (mode === "single") {
        const next = isSameDay(currentSingle, date) ? undefined : date;
        if (!isSelectedControlled) setInternalSingle(next);
        (onSelect as CalendarSingleProps["onSelect"])?.(next);
        return;
      }

      if (mode === "multiple") {
        const exists = currentMultiple.some((d) => isSameDay(d, date));
        const next = exists
          ? currentMultiple.filter((d) => !isSameDay(d, date))
          : [...currentMultiple, date];
        if (!isSelectedControlled) setInternalMultiple(next);
        (onSelect as CalendarMultipleProps["onSelect"])?.(next);
        return;
      }

      const from = currentRange?.from;
      const to = currentRange?.to;
      let next: DateRange;
      if (!from || (from && to)) {
        next = { from: date, to: undefined };
      } else if (isBefore(date, from)) {
        next = { from: date, to: from };
      } else {
        next = { from, to: date };
      }
      if (!isSelectedControlled) setInternalRange(next);
      (onSelect as CalendarRangeProps["onSelect"])?.(next);
    }

    function goToMonth(offset: number) {
      if (offset < 0 && !canStepPrev) return;
      if (offset > 0 && !canStepNext) return;
      setMonth(addMonths(displayedMonth, offset));
    }

    const effectiveWeekStartsOn: 0 | 1 = weekdays ? 1 : weekStartsOn;
    const weekdayLabels = weekdays
      ? WEEKDAYS_ONLY_LABELS
      : effectiveWeekStartsOn === 1
        ? WEEKDAY_LABELS_MON
        : WEEKDAY_LABELS_SUN;
    const columnCount = weekdays ? 5 : 7;

    const grid = React.useMemo(
      () => buildMonthGrid(displayedMonth, effectiveWeekStartsOn),
      [displayedMonth, effectiveWeekStartsOn],
    );

    const focusableDate = React.useMemo(() => {
      if (
        mode === "single" &&
        currentSingle &&
        isSameMonth(currentSingle, displayedMonth) &&
        !isDisabled(currentSingle)
      ) {
        return currentSingle;
      }
      if (isSameMonth(today, displayedMonth) && !isDisabled(today)) {
        return today;
      }
      const firstEnabled = grid.find(
        (d) => isSameMonth(d, displayedMonth) && !isDisabled(d),
      );
      return (
        firstEnabled ??
        new Date(displayedMonth.getFullYear(), displayedMonth.getMonth(), 1)
      );
    }, [mode, currentSingle, displayedMonth, today, grid, isDisabled]);

    function cellState(date: Date) {
      const outsideMonth = !isSameMonth(date, displayedMonth);
      const isHiddenByLock = parsedLock.isMonthYearLocked && outsideMonth;
      const isToday = isSameDay(date, today);
      const isBookedDay = isBooked(date);
      const reservedInfo = getReservedCellState(date);
      const event = eventFor(date);
      const isDayDisabled = isDisabled(date);

      let isSelected = false;
      let isRangeStart = false;
      let isRangeEnd = false;
      let isInRange = false;

      if (mode === "single") {
        isSelected = isSameDay(currentSingle, date);
      } else if (mode === "multiple") {
        isSelected = currentMultiple.some((d) => isSameDay(d, date));
      } else if (mode === "range" && currentRange) {
        isRangeStart = isSameDay(currentRange.from, date);
        isRangeEnd = isSameDay(currentRange.to, date);
        isInRange = isWithinRange(date, currentRange);
        isSelected = isRangeStart || isRangeEnd;
      }

      return {
        outsideMonth,
        isHiddenByLock,
        isToday,
        isBookedDay,
        reservedInfo,
        event,
        isDayDisabled,
        isSelected,
        isRangeStart,
        isRangeEnd,
        isInRange,
      };
    }

    function getItemMotionProps(index: number) {
      if (shouldReduceMotion) {
        return {
          initial: { opacity: 1 },
          animate: { opacity: 1 },
          transition: { duration: 0.1 },
        };
      }

      const initialState =
        revealEffect === "blur-scale"
          ? { opacity: 0, filter: "blur(6px)", scale: 0 }
          : { opacity: 0, filter: "blur(6px)", y: 6 };

      const animateState =
        revealEffect === "blur-scale"
          ? { opacity: 1, filter: "blur(0px)", scale: 1 }
          : { opacity: 1, filter: "blur(0px)", y: 0 };

      return {
        initial: initialState,
        animate: animateState,
        transition: {
          duration: itemDuration,
          delay: index * staggerDelay,
          ease: VENUMITY_EASE,
        },
      };
    }

    const monthLabel = `${MONTH_NAMES[displayedMonth.getMonth()]} ${displayedMonth.getFullYear()}`;
    const weeks = React.useMemo(() => {
      const rows: Date[][] = [];
      for (let i = 0; i < grid.length; i += 7) {
        const rawRow = grid.slice(i, i + 7);
        rows.push(weekdays ? rawRow.filter((d) => !isWeekendDate(d)) : rawRow);
      }
      return rows;
    }, [grid, weekdays]);

    const navButtonClasses = cn(
      "flex size-7 shrink-0 items-center justify-center rounded-sm text-muted-foreground",
      "outline-hidden transition-colors duration-150",
      "hover:bg-foreground/5 hover:text-foreground",
      "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      "disabled:pointer-events-none disabled:opacity-35",
    );

    return (
      <div
        ref={ref}
        data-mode={mode}
        data-slot="calendar"
        className={cn(
          "w-fit select-none text-foreground",
          !noShell &&
            "rounded-2xl border border-border bg-sidebar p-0.75",
          className,
        )}
      >
        <div
          data-slot="calendar-surface"
          className="shadow-sm rounded-xl border border-border bg-background p-3"
        >
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {monthLabel}
          </div>

          {/* Header */}
          <div
            data-slot="calendar-header"
            className="mb-2.5 flex items-center justify-between gap-2"
          >
            <button
              type="button"
              disabled={!canStepPrev}
              aria-label="Previous month"
              onClick={() => goToMonth(-1)}
              className={navButtonClasses}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>

            <div
              data-slot="calendar-nav-label"
              className="flex items-center gap-0.5"
            >
              <QuickNavTooltip
                label="Jump to month"
                disabled={!isQuickNavEnabled}
              >
                <button
                  type="button"
                  disabled={!isQuickNavEnabled}
                  aria-label="Show month picker"
                  onClick={() => {
                    setNavView("months");
                    triggerItemMotion();
                  }}
                  className={cn(
                    "rounded-sm px-1.5 py-1 text-[13px] font-medium tracking-tight text-foreground",
                    "outline-hidden transition-colors duration-150",
                    isQuickNavEnabled && "hover:bg-foreground/5",
                    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    navView === "months" &&
                      "bg-primary/15 font-semibold text-primary",
                  )}
                >
                  {MONTH_NAMES[displayedMonth.getMonth()]}
                </button>
              </QuickNavTooltip>

              <QuickNavTooltip
                label={
                  navView === "months" ? "Jump to year" : "Quick navigation"
                }
                disabled={!isQuickNavEnabled}
              >
                <button
                  type="button"
                  disabled={!isQuickNavEnabled}
                  aria-label="Toggle month or year picker"
                  onClick={() => {
                    if (navView === "months") {
                      openYearsView();
                    } else {
                      setNavView("months");
                      triggerItemMotion();
                    }
                  }}
                  className={cn(
                    "rounded-sm px-0.5 py-1 text-[13px] font-medium text-muted-foreground/50",
                    "outline-hidden transition-colors duration-150",
                    isQuickNavEnabled && "hover:text-muted-foreground",
                    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  )}
                >
                  |
                </button>
              </QuickNavTooltip>

              <QuickNavTooltip
                label="Jump to year"
                disabled={!isQuickNavEnabled}
              >
                <button
                  type="button"
                  disabled={!isQuickNavEnabled}
                  aria-label="Show year picker"
                  onClick={openYearsView}
                  className={cn(
                    "rounded-sm px-1.5 py-1 text-[13px] font-medium tracking-tight text-foreground tabular-nums",
                    "outline-hidden transition-colors duration-150",
                    isQuickNavEnabled && "hover:bg-foreground/5",
                    "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    navView === "years" &&
                      "bg-primary/15 font-semibold text-primary",
                  )}
                >
                  {displayedMonth.getFullYear()}
                </button>
              </QuickNavTooltip>
            </div>

            <button
              type="button"
              disabled={!canStepNext}
              aria-label="Next month"
              onClick={() => goToMonth(1)}
              className={navButtonClasses}
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div data-slot="calendar-body" className="relative">
            {navView === "days" && (
              <div data-slot="calendar-month-view">
                {/* Weekday row */}
                <div
                  data-slot="calendar-weekdays"
                  className={cn(
                    "mb-1 grid",
                    weekdays ? "grid-cols-5" : "grid-cols-7",
                  )}
                >
                  {weekdayLabels.map((label, i) => (
                    <div
                      key={`${label}-${i}`}
                      data-slot="calendar-weekday"
                      className="flex h-7 w-8 items-center justify-center text-[11px] font-medium text-muted-foreground"
                    >
                      {label}
                    </div>
                  ))}
                </div>

                {/* Day grid */}
                <div
                  ref={dayGridRef}
                  role="grid"
                  data-slot="calendar-grid"
                  aria-label={monthLabel}
                  onMouseLeave={() => setHoveredDateKey(null)}
                  className={cn(
                    "grid gap-y-0.5",
                    weekdays ? "grid-cols-5" : "grid-cols-7",
                  )}
                  onKeyDown={(e) => {
                    const rowStep = columnCount;
                    const deltas: Record<string, number> = {
                      ArrowLeft: -1,
                      ArrowRight: 1,
                      ArrowUp: -rowStep,
                      ArrowDown: rowStep,
                    };
                    let targetDate: Date | undefined;
                    const currentAttr = (e.target as HTMLElement).dataset.date;

                    if (e.key in deltas && currentAttr) {
                      const current = new Date(currentAttr);
                      const candidate = new Date(current);
                      candidate.setDate(
                        candidate.getDate() + (deltas[e.key] ?? 0),
                      );
                      if (
                        weekdays &&
                        (e.key === "ArrowLeft" || e.key === "ArrowRight")
                      ) {
                        while (isWeekendDate(candidate)) {
                          candidate.setDate(
                            candidate.getDate() +
                              (e.key === "ArrowLeft" ? -1 : 1),
                          );
                        }
                      }
                      targetDate = candidate;
                    } else if (
                      (e.key === "Home" || e.key === "End") &&
                      currentAttr
                    ) {
                      const current = new Date(currentAttr);
                      if (weekdays) {
                        const dayOfWeek = current.getDay();
                        const offsetFromMon =
                          dayOfWeek === 0 ? -1 : dayOfWeek - 1;
                        current.setDate(
                          current.getDate() +
                            (e.key === "Home"
                              ? -offsetFromMon
                              : 4 - offsetFromMon),
                        );
                      } else {
                        const weekday =
                          effectiveWeekStartsOn === 1
                            ? (current.getDay() + 6) % 7
                            : current.getDay();
                        current.setDate(
                          current.getDate() +
                            (e.key === "Home" ? -weekday : 6 - weekday),
                        );
                      }
                      targetDate = current;
                    } else if (
                      (e.key === "PageUp" || e.key === "PageDown") &&
                      currentAttr
                    ) {
                      e.preventDefault();
                      const current = new Date(currentAttr);
                      targetDate = addMonths(
                        current,
                        e.key === "PageUp" ? -1 : 1,
                      );
                      const daysInTargetMonth = new Date(
                        targetDate.getFullYear(),
                        targetDate.getMonth() + 1,
                        0,
                      ).getDate();
                      targetDate.setDate(
                        Math.min(current.getDate(), daysInTargetMonth),
                      );
                    }

                    if (!targetDate) return;
                    if (isDisabled(targetDate)) return;
                    e.preventDefault();
                    if (!isSameMonth(targetDate, displayedMonth)) {
                      if (parsedLock.isMonthYearLocked) return;
                      pendingFocusDateRef.current = targetDate;
                      setMonth(
                        new Date(
                          targetDate.getFullYear(),
                          targetDate.getMonth(),
                          1,
                        ),
                      );
                      return;
                    }
                    const iso = targetDate.toDateString();
                    const targetBtn =
                      dayGridRef.current?.querySelector<HTMLElement>(
                        `[data-date-key="${iso}"]`,
                      );
                    targetBtn?.focus();
                  }}
                >
                  {weeks.map((week, weekIndex) => (
                    <div key={weekIndex} role="row" className="contents">
                      {week.map((date, dayInWeekIndex) => {
                        const flatIndex =
                          weekIndex * columnCount + dayInWeekIndex;
                        const state = cellState(date);
                        const dateKey = date.toDateString();
                        const isHighlighted =
                          state.isSelected || state.reservedInfo.isEndpoint;
                        const isHovered =
                          hoveredDateKey === dateKey &&
                          !state.isDayDisabled &&
                          !isHighlighted;

                        if (state.isHiddenByLock) {
                          return (
                            <div
                              key={date.toISOString()}
                              role="gridcell"
                              data-slot="calendar-cell"
                              className="relative flex h-8 w-8 items-center justify-center"
                            />
                          );
                        }

                        const showSelectedRangeBand =
                          mode === "range" &&
                          Boolean(currentRange?.from) &&
                          Boolean(currentRange?.to) &&
                          !isSameDay(currentRange?.from, currentRange?.to) &&
                          (state.isInRange ||
                            state.isRangeStart ||
                            state.isRangeEnd);

                        const showReservedRangeBand =
                          state.reservedInfo.hasSpan &&
                          (state.reservedInfo.isMiddle ||
                            state.reservedInfo.isStart ||
                            state.reservedInfo.isEnd);

                        return (
                          <div
                            key={date.toISOString()}
                            role="gridcell"
                            data-slot="calendar-cell"
                            aria-selected={state.isSelected || undefined}
                            className="relative flex h-8 w-8 items-center justify-center"
                          >
                            {showReservedRangeBand && (
                              <div
                                data-slot="calendar-reserved-band"
                                aria-hidden="true"
                                className={cn(
                                  "absolute inset-y-0.5 bg-primary/15",
                                  state.reservedInfo.isStart &&
                                    state.reservedInfo.isEnd
                                    ? "inset-x-0.5 rounded-sm"
                                    : state.reservedInfo.isStart
                                      ? "right-0 left-1/2 rounded-l-sm"
                                      : state.reservedInfo.isEnd
                                        ? "right-1/2 left-0 rounded-r-sm"
                                        : "inset-x-0",
                                )}
                              />
                            )}

                            {showSelectedRangeBand && (
                              <div
                                data-slot="calendar-range-band"
                                aria-hidden="true"
                                className={cn(
                                  "absolute inset-y-0.5 bg-primary/15",
                                  state.isRangeStart
                                    ? "right-0 left-1/2 rounded-l-sm"
                                    : state.isRangeEnd
                                      ? "right-1/2 left-0 rounded-r-sm"
                                      : "inset-x-0",
                                )}
                              />
                            )}

                            <button
                              type="button"
                              data-slot="calendar-day"
                              disabled={state.isDayDisabled}
                              aria-label={dateKey}
                              aria-pressed={state.isSelected}
                              data-date={date.toISOString()}
                              data-date-key={dateKey}
                              tabIndex={isSameDay(date, focusableDate) ? 0 : -1}
                              onMouseEnter={() => {
                                if (!state.isDayDisabled) {
                                  setHoveredDateKey(dateKey);
                                }
                              }}
                              onFocus={() => {
                                if (!state.isDayDisabled) {
                                  setHoveredDateKey(dateKey);
                                }
                              }}
                              onClick={() => handleSelectDay(date)}
                              className={cn(
                                "relative z-10 flex size-8 items-center justify-center rounded-sm text-[13px] font-normal tabular-nums",
                                "outline-hidden transition-colors duration-150",
                                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                                state.outsideMonth
                                  ? "text-muted-foreground/40"
                                  : "text-foreground",
                                state.reservedInfo.isReserved &&
                                  !isHighlighted &&
                                  "font-medium text-primary",
                                isHighlighted &&
                                  "font-medium text-primary-foreground",
                                state.isToday &&
                                  !isHighlighted &&
                                  !state.reservedInfo.isReserved &&
                                  "border border-border font-semibold",
                                state.isBookedDay &&
                                  "pointer-events-none bg-background text-muted-foreground/50 line-through",
                                state.isDayDisabled &&
                                  !state.isBookedDay &&
                                  "pointer-events-none text-muted-foreground opacity-30",
                              )}
                            >
                              {isHovered && (
                                <motion.div
                                  layoutId={
                                    shouldReduceMotion
                                      ? undefined
                                      : `${instanceId}-hovered-day`
                                  }
                                  aria-hidden="true"
                                  transition={MOVER_SPRING}
                                  className="pointer-events-none absolute inset-0 -z-10 rounded-sm border border-primary/25 bg-primary/10 shadow-xs"
                                />
                              )}

                              {state.reservedInfo.isEndpoint && (
                                <div
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 -z-10 rounded-sm bg-primary shadow-sm"
                                />
                              )}

                              {state.isSelected && (
                                <motion.div
                                  layoutId={
                                    shouldReduceMotion || mode !== "single"
                                      ? undefined
                                      : `${instanceId}-selected-day`
                                  }
                                  aria-hidden="true"
                                  transition={MOVER_SPRING}
                                  className="pointer-events-none absolute inset-0 -z-10 rounded-sm bg-primary shadow-sm"
                                />
                              )}

                              <motion.span
                                key={`day-item-${renderCycle}-${dateKey}`}
                                {...getItemMotionProps(flatIndex)}
                                className="relative z-10 inline-flex items-center justify-center"
                              >
                                {date.getDate()}
                              </motion.span>

                              {state.event && (
                                <span
                                  data-slot="calendar-event-dot"
                                  aria-hidden="true"
                                  className={cn(
                                    "absolute bottom-1 z-10 size-1 rounded-full",
                                    isHighlighted
                                      ? "bg-primary-foreground"
                                      : "bg-primary",
                                  )}
                                />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {navView === "months" && (
              <div
                data-slot="calendar-month-picker"
                className="grid grid-cols-3 gap-1.5 py-1"
              >
                {MONTH_NAMES.map((name, i) => {
                  const isCurrentMonth = i === displayedMonth.getMonth();
                  return (
                    <motion.button
                      key={`month-item-${renderCycle}-${name}`}
                      type="button"
                      {...getItemMotionProps(i)}
                      onClick={() => {
                        setMonth(new Date(displayedMonth.getFullYear(), i, 1));
                        setNavView("days");
                      }}
                      className={cn(
                        "flex h-10 w-18 items-center justify-center rounded-sm text-[13px] font-medium text-foreground",
                        "outline-hidden transition-colors duration-150",
                        "hover:bg-primary/10 hover:text-primary",
                        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        isCurrentMonth &&
                          "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground",
                      )}
                    >
                      {name.slice(0, 3)}
                    </motion.button>
                  );
                })}
              </div>
            )}

            {navView === "years" && (
              <div data-slot="calendar-year-picker">
                <div className="mb-1.5 flex items-center justify-between px-0.5">
                  <button
                    type="button"
                    aria-label="Previous years"
                    onClick={() => {
                      setYearAnchor((y) => y - 12);
                      triggerItemMotion();
                    }}
                    className={navButtonClasses}
                  >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                  </button>
                  <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                    {yearAnchor - 5}–{yearAnchor + 6}
                  </span>
                  <button
                    type="button"
                    aria-label="Next years"
                    onClick={() => {
                      setYearAnchor((y) => y + 12);
                      triggerItemMotion();
                    }}
                    className={navButtonClasses}
                  >
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5 py-1">
                  {Array.from({ length: 12 }, (_, i) => yearAnchor - 5 + i).map(
                    (year, i) => {
                      const isSelectedYear =
                        year === displayedMonth.getFullYear();
                      return (
                        <motion.button
                          key={`year-item-${renderCycle}-${year}`}
                          type="button"
                          {...getItemMotionProps(i)}
                          onClick={() => {
                            setMonth(
                              new Date(year, displayedMonth.getMonth(), 1),
                            );
                            setNavView("months");
                          }}
                          className={cn(
                            "flex h-10 w-18 items-center justify-center rounded-sm text-[13px] font-medium text-foreground tabular-nums",
                            "outline-hidden transition-colors duration-150",
                            "hover:bg-primary/10 hover:text-primary",
                            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                            isSelectedYear &&
                              "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground",
                          )}
                        >
                          {year}
                        </motion.button>
                      );
                    },
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  },
);

Calendar.displayName = "Calendar";
