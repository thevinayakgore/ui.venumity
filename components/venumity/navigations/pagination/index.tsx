"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { motion, LayoutGroup, useReducedMotion } from "framer-motion";
import {
  Play,
  Pause,
  Check,
  Clock,
  Sparkles,
  RotateCcw,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MoreHorizontal,
  SlidersHorizontal,
} from "lucide-react";

/* ─── Motion Tokens ─────────────────────────────────────────── */

const SPRING = {
  fast: { type: "spring", duration: 0.4, bounce: 0 },
  moderate: { type: "spring", duration: 0.8, bounce: 0 },
  slow: { type: "spring", duration: 1.2, bounce: 0 },
} as const;

const BLUR_TRANSITION = {
  duration: 0.65,
  ease: [0.23, 1, 0.32, 1] as const,
};

export const DEFAULT_MAX_NUM = Infinity;

/* ─── Context ───────────────────────────────────────────────── */

type PaginationContextValue = {
  page: number;
  groupId: string;
  maxNum: number;
  disabled: boolean;
  totalPages: number;
  reduceMotion: boolean;
  onPageChange: (page: number) => void;
};

const PaginationContext = React.createContext<PaginationContextValue | null>(
  null,
);

export function usePaginationContext() {
  const ctx = React.useContext(PaginationContext);

  if (!ctx) {
    throw new Error(
      "Pagination compound components must be used within <Pagination>",
    );
  }

  return ctx;
}

/* ─── Visible Page Window ───────────────────────────────────── */

export function getVisiblePages(
  page: number,
  totalPages: number,
  maxNum: number = DEFAULT_MAX_NUM,
): number[] {
  const safeTotal = Math.max(0, totalPages);

  if (safeTotal === 0) return [];

  const limit = Math.max(1, maxNum);

  if (safeTotal <= limit) {
    return Array.from({ length: safeTotal }, (_, i) => i + 1);
  }

  const half = Math.floor((limit - 1) / 2);
  let start = Math.max(1, page - half);
  let end = start + limit - 1;

  if (end > safeTotal) {
    end = safeTotal;
    start = Math.max(1, end - limit + 1);
  }

  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

/* ─── Root <Pagination> ─────────────────────────────────────── */

export interface PaginationProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "onChange"
> {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  maxNum?: number;
  disabled?: boolean;
}

export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  function Pagination(
    {
      page,
      totalPages,
      onPageChange,
      maxNum = DEFAULT_MAX_NUM,
      disabled = false,
      className,
      children,
      ...props
    },
    ref,
  ) {
    const groupId = React.useId();
    const prefersReducedMotion = useReducedMotion();
    const reduceMotion = Boolean(prefersReducedMotion);
    const resolvedMaxNum = Math.max(1, maxNum);

    const ctx = React.useMemo<PaginationContextValue>(
      () => ({
        groupId,
        page,
        totalPages,
        onPageChange,
        maxNum: resolvedMaxNum,
        disabled,
        reduceMotion,
      }),
      [
        groupId,
        page,
        totalPages,
        onPageChange,
        resolvedMaxNum,
        disabled,
        reduceMotion,
      ],
    );

    return (
      <PaginationContext.Provider value={ctx}>
        <LayoutGroup id={groupId}>
          <nav
            ref={ref}
            data-slot="pagination"
            aria-label="pagination"
            className={cn(
              "inline-flex w-fit flex-col gap-1.5 rounded-xl border bg-sidebar p-1.5 text-card-foreground select-none",
              className,
            )}
            {...props}
          >
            {children}
          </nav>
        </LayoutGroup>
      </PaginationContext.Provider>
    );
  },
);

Pagination.displayName = "Pagination";

/* ─── Layout & Structural Parts ─────────────────────────────── */

export type PaginationBarProps = React.HTMLAttributes<HTMLDivElement>;

export function PaginationBar({
  className,
  children,
  ...props
}: PaginationBarProps) {
  const { maxNum } = usePaginationContext();

  const filteredChildren = React.useMemo(() => {
    const buttonElements: React.ReactElement[] = [];

    function collectButtons(node: React.ReactNode) {
      if (!React.isValidElement(node)) return;

      if (node.type === PaginationButton) {
        buttonElements.push(node);
        return;
      }

      const childProp = (node.props as { children?: React.ReactNode }).children;

      if (childProp !== undefined) {
        React.Children.forEach(childProp, collectButtons);
      }
    }

    React.Children.forEach(children, collectButtons);

    const allowedSet = new Set(
      Number.isFinite(maxNum)
        ? buttonElements.slice(0, maxNum)
        : buttonElements,
    );

    function filterNode(node: React.ReactNode): React.ReactNode {
      if (!React.isValidElement(node)) return node;

      if (node.type === PaginationButton) {
        return allowedSet.has(node) ? node : null;
      }

      const childProp = (node.props as { children?: React.ReactNode }).children;

      if (childProp !== undefined) {
        return React.cloneElement(node, {
          children: React.Children.map(childProp, filterNode),
        } as Partial<typeof node.props>);
      }

      return node;
    }

    return React.Children.map(children, filterNode);
  }, [children, maxNum]);

  return (
    <div
      data-slot="pagination-bar"
      className={cn(
        "flex flex-wrap items-center gap-1 rounded-lg border bg-background p-1.5 shadow-md",
        className,
      )}
      {...props}
    >
      {filteredChildren}
    </div>
  );
}

PaginationBar.displayName = "PaginationBar";

export type PaginationGroupProps = React.HTMLAttributes<HTMLDivElement>;

export function PaginationGroup({ className, ...props }: PaginationGroupProps) {
  return (
    <div
      data-slot="pagination-group"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-md border bg-muted/40 p-0.5",
        className,
      )}
      {...props}
    />
  );
}

PaginationGroup.displayName = "PaginationGroup";

export type PaginationSeparatorProps = React.HTMLAttributes<HTMLSpanElement>;

export function PaginationSeparator({
  className,
  ...props
}: PaginationSeparatorProps) {
  return (
    <span
      data-slot="pagination-separator"
      aria-hidden="true"
      className={cn(
        "mx-0.5 h-5 w-px shrink-0 bg-muted-foreground/30",
        className,
      )}
      {...props}
    />
  );
}

PaginationSeparator.displayName = "PaginationSeparator";

/* ─── Core Number & Step Buttons ────────────────────────────── */

export interface PaginationButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  value: number;
  children?: React.ReactNode;
}

export function PaginationButton({
  value,
  className,
  onClick,
  disabled,
  children,
  ...props
}: PaginationButtonProps) {
  const {
    groupId,
    page,
    onPageChange,
    disabled: groupDisabled,
    reduceMotion,
  } = usePaginationContext();

  const isActive = page === value;
  const isDisabled = groupDisabled || disabled;

  return (
    <button
      type="button"
      data-slot="pagination-button"
      data-active={isActive ? "" : undefined}
      aria-label={`Page ${value}`}
      aria-current={isActive ? "page" : undefined}
      disabled={isDisabled}
      onClick={(e) => {
        onClick?.(e);

        if (!e.defaultPrevented && !isDisabled) {
          onPageChange(value);
        }
      }}
      className={cn(
        "relative isolate inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-xs font-medium tabular-nums outline-none",
        "transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
        "hover:bg-sidebar hover:text-foreground",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-40",
        isActive ? "text-foreground" : "text-muted-foreground",
        className,
      )}
      {...props}
    >
      {isActive ? (
        <motion.div
          layoutId={`pagination-active-pill-${groupId}`}
          aria-hidden="true"
          data-slot="pagination-indicator"
          className="absolute inset-0 -z-10 rounded-lg border bg-muted shadow-xs"
          transition={reduceMotion ? { duration: 0 } : SPRING.moderate}
        />
      ) : null}

      <motion.span
        key={`${value}-${isActive ? "active" : "idle"}-${page}`}
        className="relative z-10 inline-block"
        initial={
          reduceMotion
            ? false
            : isActive
              ? {
                  filter: "blur(10px)",
                  opacity: 0.7,
                  scale: 0.96,
                }
              : {
                  filter: "blur(0px)",
                  opacity: 1,
                  scale: 1,
                }
        }
        animate={{
          filter: "blur(0px)",
          opacity: 1,
          scale: 1,
        }}
        transition={reduceMotion ? { duration: 0 } : BLUR_TRANSITION}
      >
        {children ?? value}
      </motion.span>
    </button>
  );
}

PaginationButton.displayName = "PaginationButton";

export type PaginationStepButtonProps =
  React.ButtonHTMLAttributes<HTMLButtonElement>;

const stepButtonClass = cn(
  "inline-flex h-8 items-center justify-center gap-1 rounded-md px-2 text-xs font-medium outline-none",
  "text-muted-foreground transition-colors duration-150",
  "hover:bg-muted hover:text-foreground",
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  "disabled:pointer-events-none disabled:opacity-40",
  "[&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0",
);

export function PaginationPrevious({
  className,
  onClick,
  disabled,
  children,
  ...props
}: PaginationStepButtonProps) {
  const {
    page,
    onPageChange,
    disabled: groupDisabled,
  } = usePaginationContext();

  const isDisabled = groupDisabled || disabled || page <= 1;

  return (
    <button
      type="button"
      data-slot="pagination-previous"
      aria-label="Previous page"
      disabled={isDisabled}
      onClick={(e) => {
        onClick?.(e);

        if (!e.defaultPrevented && !isDisabled) {
          onPageChange(Math.max(1, page - 1));
        }
      }}
      className={cn(stepButtonClass, className)}
      {...props}
    >
      <ChevronLeft />
      {children}
    </button>
  );
}

PaginationPrevious.displayName = "PaginationPrevious";

export function PaginationNext({
  className,
  onClick,
  disabled,
  children,
  ...props
}: PaginationStepButtonProps) {
  const {
    page,
    totalPages,
    onPageChange,
    disabled: groupDisabled,
  } = usePaginationContext();

  const isDisabled = groupDisabled || disabled || page >= totalPages;

  return (
    <button
      type="button"
      data-slot="pagination-next"
      aria-label="Next page"
      disabled={isDisabled}
      onClick={(e) => {
        onClick?.(e);

        if (!e.defaultPrevented && !isDisabled) {
          onPageChange(Math.min(totalPages, page + 1));
        }
      }}
      className={cn(stepButtonClass, className)}
      {...props}
    >
      {children}
      <ChevronRight />
    </button>
  );
}

PaginationNext.displayName = "PaginationNext";

export function PaginationFirst({
  className,
  onClick,
  disabled,
  children,
  ...props
}: PaginationStepButtonProps) {
  const {
    page,
    onPageChange,
    disabled: groupDisabled,
  } = usePaginationContext();

  const isDisabled = groupDisabled || disabled || page <= 1;

  return (
    <button
      type="button"
      data-slot="pagination-first"
      aria-label="First page"
      disabled={isDisabled}
      onClick={(e) => {
        onClick?.(e);

        if (!e.defaultPrevented && !isDisabled) {
          onPageChange(1);
        }
      }}
      className={cn(stepButtonClass, className)}
      {...props}
    >
      <ChevronsLeft />
      {children}
    </button>
  );
}

PaginationFirst.displayName = "PaginationFirst";

export function PaginationLast({
  className,
  onClick,
  disabled,
  children,
  ...props
}: PaginationStepButtonProps) {
  const {
    page,
    totalPages,
    onPageChange,
    disabled: groupDisabled,
  } = usePaginationContext();

  const isDisabled = groupDisabled || disabled || page >= totalPages;

  return (
    <button
      type="button"
      data-slot="pagination-last"
      aria-label="Last page"
      disabled={isDisabled}
      onClick={(e) => {
        onClick?.(e);

        if (!e.defaultPrevented && !isDisabled) {
          onPageChange(totalPages);
        }
      }}
      className={cn(stepButtonClass, className)}
      {...props}
    >
      {children}
      <ChevronsRight />
    </button>
  );
}

PaginationLast.displayName = "PaginationLast";

export type PaginationEllipsisProps = React.HTMLAttributes<HTMLSpanElement>;

export function PaginationEllipsis({
  className,
  ...props
}: PaginationEllipsisProps) {
  return (
    <span
      data-slot="pagination-ellipsis"
      aria-hidden="true"
      className={cn(
        "inline-flex h-8 w-7 items-center justify-center text-muted-foreground opacity-60",
        className,
      )}
      {...props}
    >
      <MoreHorizontal className="size-3.5" />
    </span>
  );
}

PaginationEllipsis.displayName = "PaginationEllipsis";

/* ─── Counter, Progress & Status Parts ──────────────────────── */

export interface PaginationCounterProps extends React.HTMLAttributes<HTMLSpanElement> {
  label?: string;
}

export function PaginationCounter({
  label = "Page",
  className,
  children,
  ...props
}: PaginationCounterProps) {
  const { page, totalPages } = usePaginationContext();

  return (
    <span
      data-slot="pagination-counter"
      className={cn(
        "inline-flex gap-1.5 h-8 items-center rounded-md border bg-muted/60 px-2.5 text-xs font-medium tabular-nums text-muted-foreground",
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          {label}&nbsp;
          <span className="text-foreground">{page}</span>
          <span className="opacity-50">/</span>
          {totalPages}
        </>
      )}
    </span>
  );
}

PaginationCounter.displayName = "PaginationCounter";

export interface PaginationRangeInfoProps extends React.HTMLAttributes<HTMLSpanElement> {
  pageSize: number;
  totalItems: number;
}

export function PaginationRangeInfo({
  pageSize,
  totalItems,
  className,
  ...props
}: PaginationRangeInfoProps) {
  const { page } = usePaginationContext();

  const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);

  return (
    <span
      data-slot="pagination-range-info"
      className={cn(
        "inline-flex h-8 items-center rounded-md border bg-background px-2.5 text-xs font-medium tabular-nums text-muted-foreground shadow-2xs",
        className,
      )}
      {...props}
    >
      <span className="text-foreground">
        {start}–{end}
      </span>
      <span className="mx-1 opacity-50">of</span>
      <span className="text-foreground">{totalItems}</span>
    </span>
  );
}

PaginationRangeInfo.displayName = "PaginationRangeInfo";

export interface PaginationProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
}

export function PaginationProgressBar({
  value,
  className,
  ...props
}: PaginationProgressBarProps) {
  const { page, totalPages, reduceMotion } = usePaginationContext();

  const pct =
    value !== undefined
      ? Math.max(0, Math.min(100, value))
      : totalPages > 0
        ? Math.max(0, Math.min(100, (page / totalPages) * 100))
        : 0;

  return (
    <div
      data-slot="pagination-progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      className={cn(
        "h-1.5 w-full overflow-hidden rounded-full border bg-muted/70",
        className,
      )}
      {...props}
    >
      <motion.div
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={reduceMotion ? { duration: 0 } : SPRING.moderate}
        className="h-full rounded-full bg-foreground"
      />
    </div>
  );
}

PaginationProgressBar.displayName = "PaginationProgressBar";

/* ─── Dots & Carousel Sync Parts ────────────────────────────── */

export interface PaginationDotsProps extends React.HTMLAttributes<HTMLDivElement> {
  maxDots?: number;
}

export function PaginationDots({
  maxDots,
  className,
  ...props
}: PaginationDotsProps) {
  const {
    page,
    groupId,
    disabled,
    totalPages,
    maxNum,
    onPageChange,
    reduceMotion,
  } = usePaginationContext();

  const limit = maxDots !== undefined ? Math.min(maxDots, maxNum) : maxNum;

  const count = Math.min(totalPages, Math.max(1, limit));

  return (
    <div
      data-slot="pagination-dots"
      role="tablist"
      aria-label="Slide indicators"
      className={cn("inline-flex items-center gap-1 px-1", className)}
      {...props}
    >
      {Array.from({ length: count }, (_, idx) => {
        const targetPage = idx + 1;
        const isActive = page === targetPage;

        return (
          <button
            role="tab"
            type="button"
            key={targetPage}
            disabled={disabled}
            aria-selected={isActive}
            aria-label={`Go to item ${targetPage}`}
            onClick={() => onPageChange(targetPage)}
            className="relative flex h-6 items-center justify-center rounded-full px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {isActive ? (
              <motion.span
                layoutId={`pagination-dot-${groupId}`}
                transition={reduceMotion ? { duration: 0 } : SPRING.moderate}
                className="block h-2 w-5 rounded-full bg-foreground"
              />
            ) : (
              <span className="block size-2 rounded-full bg-muted-foreground/35 transition-colors hover:bg-muted-foreground/65" />
            )}
          </button>
        );
      })}
    </div>
  );
}

PaginationDots.displayName = "PaginationDots";

export interface PaginationAutoplayToggleProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  playing: boolean;
  onTogglePlay: () => void;
}

export function PaginationAutoplayToggle({
  playing,
  onTogglePlay,
  className,
  onClick,
  ...props
}: PaginationAutoplayToggleProps) {
  return (
    <button
      type="button"
      data-slot="pagination-autoplay-toggle"
      aria-pressed={playing}
      aria-label={playing ? "Pause autoplay" : "Play autoplay"}
      onClick={(e) => {
        onClick?.(e);

        if (!e.defaultPrevented) onTogglePlay();
      }}
      className={cn(stepButtonClass, "gap-1.5 px-2.5", className)}
      {...props}
    >
      {playing ? <Pause /> : <Play />}
      <span>{playing ? "Pause" : "Play"}</span>
    </button>
  );
}

PaginationAutoplayToggle.displayName = "PaginationAutoplayToggle";

/* ─── Load More & Infinite Scroll Parts ───────────────────────── */

export interface PaginationLoadMoreProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  hasMore?: boolean;
  loadedCount?: number;
  totalCount?: number;
  onLoadMore?: () => void;
}

export function PaginationLoadMore({
  isLoading = false,
  hasMore = true,
  loadedCount,
  totalCount,
  onLoadMore,
  className,
  onClick,
  disabled,
  children,
  ...props
}: PaginationLoadMoreProps) {
  const { disabled: groupDisabled } = usePaginationContext();

  const isDisabled = groupDisabled || disabled || isLoading || !hasMore;

  return (
    <div
      data-slot="pagination-load-more"
      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background p-1.5 shadow-sm"
    >
      {loadedCount != null && totalCount != null && (
        <span className="px-2 text-xs font-medium tabular-nums text-muted-foreground">
          <span className="text-foreground">{loadedCount}</span> / {totalCount}
        </span>
      )}

      <button
        type="button"
        disabled={isDisabled}
        onClick={(e) => {
          onClick?.(e);

          if (!e.defaultPrevented && !isDisabled) {
            onLoadMore?.();
          }
        }}
        className={cn(
          "inline-flex h-8 items-center justify-center gap-2 rounded-md border bg-muted px-3 text-xs font-medium text-foreground shadow-2xs outline-none",
          "transition-colors duration-150 hover:bg-muted/80",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:pointer-events-none disabled:opacity-45",
          className,
        )}
        {...props}
      >
        {isLoading ? (
          <span
            aria-hidden="true"
            className="size-3.5 shrink-0 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin"
          />
        ) : null}

        <span>
          {children ??
            (isLoading ? "Loading…" : hasMore ? "Load more" : "All loaded")}
        </span>
      </button>
    </div>
  );
}

PaginationLoadMore.displayName = "PaginationLoadMore";

/* ─── Table, Page Size & Jump Parts ─────────────────────────── */

export interface PaginationPageSizeSelectProps extends Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  "onChange"
> {
  pageSize: number;
  options?: number[];
  onPageSizeChange: (size: number) => void;
  label?: string;
}

export function PaginationPageSizeSelect({
  pageSize,
  options = [10, 20, 50, 100],
  onPageSizeChange,
  label = "Rows",
  className,
  ...props
}: PaginationPageSizeSelectProps) {
  const { disabled } = usePaginationContext();

  return (
    <label
      data-slot="pagination-page-size"
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-md border bg-background px-2 text-xs font-medium text-muted-foreground shadow-2xs",
        className,
      )}
    >
      <SlidersHorizontal className="size-3.5 shrink-0" />
      <span>{label}</span>

      <select
        disabled={disabled}
        value={pageSize}
        onChange={(e) => onPageSizeChange(Number(e.target.value))}
        className="bg-transparent font-medium text-foreground outline-none tabular-nums"
        {...props}
      >
        {options.map((opt) => (
          <option
            key={opt}
            value={opt}
            className="bg-background text-foreground"
          >
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}

PaginationPageSizeSelect.displayName = "PaginationPageSizeSelect";

export interface PaginationJumpInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "onChange"
> {
  submitLabel?: string;
}

export function PaginationJumpInput({
  submitLabel = "Go",
  className,
  ...props
}: PaginationJumpInputProps) {
  const { page, totalPages, onPageChange, disabled } = usePaginationContext();

  const [draft, setDraft] = React.useState(String(page));

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      setDraft(String(page));
    }, 100);

    return () => clearTimeout(timeout);
  }, [page]);

  function commit() {
    const parsed = Number.parseInt(draft, 10);

    if (Number.isNaN(parsed)) {
      setDraft(String(page));
      return;
    }

    const clamped = Math.max(1, Math.min(totalPages || 1, parsed));

    setDraft(String(clamped));
    onPageChange(clamped);
  }

  return (
    <div
      data-slot="pagination-jump"
      className={cn(
        "inline-flex h-8 items-center gap-1 rounded-md border bg-sidebar p-0.75 text-xs text-muted-foreground shadow-2xs",
        className,
      )}
    >
      <input
        type="number"
        min={1}
        max={Math.max(1, totalPages)}
        disabled={disabled}
        value={draft}
        aria-label="Jump to page number"
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          }
        }}
        className="w-10 rounded-sm border bg-background px-1 py-0.75 text-center font-medium tabular-nums text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        {...props}
      />

      <button
        type="button"
        disabled={disabled}
        onClick={commit}
        className="rounded-sm px-1.5 py-1 font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-40"
      >
        {submitLabel}
      </button>
    </div>
  );
}

PaginationJumpInput.displayName = "PaginationJumpInput";

/* ─── Wizard / Setup Form & Timeline Parts ──────────────────── */

export interface PaginationStepItem {
  step: number;
  title: string;
  meta?: string;
  completed?: boolean;
}

export interface PaginationStepRailProps extends React.HTMLAttributes<HTMLDivElement> {
  steps: PaginationStepItem[];
}

export function PaginationStepRail({
  steps,
  className,
  ...props
}: PaginationStepRailProps) {
  const { groupId, page, maxNum, onPageChange, disabled, reduceMotion } =
    usePaginationContext();

  const visibleSteps = Number.isFinite(maxNum) ? steps.slice(0, maxNum) : steps;

  return (
    <div
      data-slot="pagination-step-rail"
      role="tablist"
      aria-label="Setup steps"
      className={cn(
        "flex flex-wrap items-center gap-1 rounded-lg border bg-background p-1.5 shadow-md",
        className,
      )}
      {...props}
    >
      {visibleSteps.map((item) => {
        const isCurrent = page === item.step;

        return (
          <button
            role="tab"
            type="button"
            key={item.step}
            disabled={disabled}
            aria-selected={isCurrent}
            onClick={() => onPageChange(item.step)}
            className={cn(
              "relative isolate inline-flex items-center gap-1.5 rounded-md pr-3 p-2 text-xs font-medium outline-none transition-colors",
              "focus-visible:ring-2 focus-visible:ring-ring",
              isCurrent
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {isCurrent ? (
              <motion.span
                aria-hidden="true"
                layoutId={`pagination-step-${groupId}`}
                transition={reduceMotion ? { duration: 0 } : SPRING.moderate}
                className="absolute inset-0 -z-10 rounded-md border bg-muted shadow-2xs"
              />
            ) : null}

            <motion.span
              key={`${item.step}-${isCurrent ? "active" : "idle"}`}
              className="inline-flex items-center gap-1.5"
              initial={
                reduceMotion || !isCurrent
                  ? false
                  : {
                      filter: "blur(10px)",
                      opacity: 0.75,
                    }
              }
              animate={{
                filter: "blur(0px)",
                opacity: 1,
              }}
              transition={reduceMotion ? { duration: 0 } : BLUR_TRANSITION}
            >
              <span className="inline-flex size-4 items-center justify-center rounded-full border bg-background text-[10px] font-semibold tabular-nums">
                {item.completed ? <Check className="size-2.5" /> : item.step}
              </span>

              <span>{item.title}</span>
            </motion.span>
          </button>
        );
      })}
    </div>
  );
}

PaginationStepRail.displayName = "PaginationStepRail";

export interface PaginationTimelineTrackProps extends React.HTMLAttributes<HTMLDivElement> {
  milestones: {
    page: number;
    label: string;
    time?: string;
  }[];
}

export function PaginationTimelineTrack({
  milestones,
  className,
  ...props
}: PaginationTimelineTrackProps) {
  const { groupId, page, maxNum, onPageChange, disabled, reduceMotion } =
    usePaginationContext();

  const visibleMilestones = Number.isFinite(maxNum)
    ? milestones.slice(0, maxNum)
    : milestones;

  return (
    <div
      data-slot="pagination-timeline"
      className={cn(
        "flex flex-wrap items-center gap-1.5 rounded-lg border bg-background p-1.5 shadow-sm",
        className,
      )}
      {...props}
    >
      {visibleMilestones.map((m) => {
        const active = page === m.page;

        return (
          <button
            key={m.page}
            type="button"
            disabled={disabled}
            onClick={() => onPageChange(m.page)}
            className={cn(
              "relative isolate inline-flex items-center gap-1.5 rounded-md pr-3 p-2 text-xs outline-none transition-colors",
              "focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "font-medium text-foreground"
                : "text-muted-foreground hover:bg-sidebar hover:text-foreground",
            )}
          >
            {active ? (
              <motion.span
                layoutId={`pagination-timeline-${groupId}`}
                aria-hidden="true"
                transition={reduceMotion ? { duration: 0 } : SPRING.moderate}
                className="absolute inset-0 -z-10 rounded-md border bg-muted shadow-2xs"
              />
            ) : null}

            <Clock className="size-3.5 shrink-0 opacity-70" />

            <motion.span
              key={`${m.page}-${active ? "active" : "idle"}-${page}`}
              className="inline-flex items-center gap-2"
              initial={
                reduceMotion || !active
                  ? false
                  : {
                      filter: "blur(10px)",
                      opacity: 0.75,
                    }
              }
              animate={{
                filter: "blur(0px)",
                opacity: 1,
              }}
              transition={reduceMotion ? { duration: 0 } : BLUR_TRANSITION}
            >
              <span>{m.label}</span>

              {m.time ? (
                <span className="text-[0.65rem] tabular-nums opacity-65">
                  {m.time}
                </span>
              ) : null}
            </motion.span>
          </button>
        );
      })}
    </div>
  );
}

PaginationTimelineTrack.displayName = "PaginationTimelineTrack";

/* ─── Utility Action Parts ──────────────────────────────────── */

export interface PaginationResetButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  targetPage?: number;
  label?: string;
}

export function PaginationResetButton({
  targetPage = 1,
  label = "Reset",
  className,
  onClick,
  ...props
}: PaginationResetButtonProps) {
  const { page, onPageChange, disabled } = usePaginationContext();

  return (
    <button
      type="button"
      data-slot="pagination-reset"
      disabled={disabled || page === targetPage}
      onClick={(e) => {
        onClick?.(e);

        if (!e.defaultPrevented) onPageChange(targetPage);
      }}
      className={cn(stepButtonClass, "gap-1.5", className)}
      {...props}
    >
      <RotateCcw />
      <span>{label}</span>
    </button>
  );
}

PaginationResetButton.displayName = "PaginationResetButton";

export interface PaginationSortButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  direction: "asc" | "desc";
  onToggleSort: () => void;
  label?: string;
}

export function PaginationSortButton({
  direction,
  onToggleSort,
  label = "Order",
  className,
  onClick,
  ...props
}: PaginationSortButtonProps) {
  return (
    <button
      type="button"
      data-slot="pagination-sort"
      aria-label={`Sort ${direction === "asc" ? "ascending" : "descending"}`}
      onClick={(e) => {
        onClick?.(e);

        if (!e.defaultPrevented) onToggleSort();
      }}
      className={cn(stepButtonClass, "gap-1.5", className)}
      {...props}
    >
      <ArrowUpDown />
      <span>
        {label} ({direction.toUpperCase()})
      </span>
    </button>
  );
}

PaginationSortButton.displayName = "PaginationSortButton";

export interface PaginationSubmitButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isSubmitting?: boolean;
  completeLabel?: string;
}

export function PaginationSubmitButton({
  isSubmitting = false,
  completeLabel = "Complete Setup",
  className,
  children,
  ...props
}: PaginationSubmitButtonProps) {
  return (
    <button
      type="button"
      data-slot="pagination-submit"
      disabled={isSubmitting || props.disabled}
      className={cn(
        "inline-flex h-8 items-center justify-center gap-1.5 rounded-md border bg-foreground px-3 text-xs font-medium text-background shadow-2xs outline-none",
        "transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-45",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
      {...props}
    >
      <Sparkles className="size-3.5" />
      <span>{isSubmitting ? "Saving…" : (children ?? completeLabel)}</span>
    </button>
  );
}

PaginationSubmitButton.displayName = "PaginationSubmitButton";
