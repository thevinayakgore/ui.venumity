"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Minus, Plus } from "lucide-react";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

export type SliderSize = "sm" | "md" | "lg";
export type SliderTone = "neutral" | "brand";
export type SliderTooltipMode = boolean | "hover";
export type SliderThumbShape = "circle" | "square" | "pill" | "bar";

export interface SliderMark {
  value: number;
  label?: React.ReactNode;
}

export interface SliderMotionConfig {
  blur?: boolean;
  stagger?: number;
  duration?: number;
}

const VENUMITY_EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

const THUMB_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 30,
  mass: 0.75,
};

const MICRO_TAP_SPRING = {
  type: "spring" as const,
  stiffness: 560,
  damping: 28,
  mass: 0.65,
};

/** Control height matches the thumb so Base UI `top: 50%` + `translate: -50%` lands on the rail. */
const CONTROL_SIZES: Record<SliderSize, string> = {
  sm: "h-5",
  md: "h-6",
  lg: "h-7",
};

const TRACK_SIZES: Record<SliderSize, string> = {
  sm: "h-1.5",
  md: "h-2",
  lg: "h-2.5",
};

const THUMB_SHAPES: Record<SliderThumbShape, Record<SliderSize, string>> = {
  circle: {
    sm: "size-4 ring-3 ring-transparent rounded-full",
    md: "size-5 ring-4 ring-transparent rounded-full",
    lg: "size-6 ring-5 ring-transparent rounded-full",
  },
  square: {
    sm: "size-3.5 ring-3 ring-transparent rounded-[3px]",
    md: "size-4 ring-4 ring-transparent rounded-[4px]",
    lg: "size-5 ring-5 ring-transparent rounded-[5px]",
  },
  pill: {
    sm: "h-4 w-7 ring-3 ring-transparent rounded-full",
    md: "h-5 w-8 ring-4 ring-transparent rounded-full",
    lg: "h-6 w-9 ring-5 ring-transparent rounded-full",
  },
  bar: {
    sm: "h-4 w-2 ring-3 ring-transparent rounded-full",
    md: "h-5 w-2.5 ring-4 ring-transparent rounded-full",
    lg: "h-6 w-3 ring-5 ring-transparent rounded-full",
  },
};

const FILL_TONES: Record<SliderTone, string> = {
  neutral: "bg-foreground/75",
  brand: "bg-foreground",
};

function clampValue(val: number, min: number, max: number, step: number) {
  const stepped = step > 0 ? Math.round((val - min) / step) * step + min : val;
  const clamped = Math.min(max, Math.max(min, stepped));
  const decimals = step.toString().split(".")[1]?.length ?? 0;
  return Number(clamped.toFixed(decimals));
}

function computeMinSteps(minDistance: number, step: number) {
  if (!minDistance || minDistance <= 0 || step <= 0) return 0;
  return Math.max(0, Math.round(minDistance / step));
}

function getTickPercentages(
  min: number,
  max: number,
  step: number,
  tickCount?: number,
): number[] {
  if (max <= min) return [];
  if (tickCount && tickCount > 1) {
    return Array.from({ length: tickCount }, (_, i) =>
      Number(((i / (tickCount - 1)) * 100).toFixed(2)),
    );
  }
  if (step > 0) {
    const totalSteps = Math.floor((max - min) / step);
    if (totalSteps > 0 && totalSteps <= 40) {
      return Array.from({ length: totalSteps + 1 }, (_, i) => {
        const val = Math.min(max, min + i * step);
        return Number((((val - min) / (max - min)) * 100).toFixed(2));
      });
    }
  }
  return [0, 25, 50, 75, 100];
}

/* ─── Sub-Part 1: Header (Label, Description & Inline Value) ── */

function SliderHeader({
  id,
  label,
  description,
  inlineValue,
  displayText,
  valueKey,
  reduceMotion,
  duration,
  useBlur,
}: {
  id: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  inlineValue?: boolean;
  displayText: string;
  valueKey: string | number;
  reduceMotion: boolean;
  duration: number;
  useBlur: boolean;
}) {
  if (!label && !description && !inlineValue) return null;

  return (
    <div
      data-slot="slider-header"
      className="flex items-center justify-between gap-2"
    >
      <div className="flex min-w-0 items-baseline gap-2">
        {label ? (
          <label
            htmlFor={id}
            className="text-sm font-medium leading-none tracking-tight text-foreground"
          >
            {label}
          </label>
        ) : null}
        {description ? (
          <span className="truncate text-xs text-muted-foreground">
            {description}
          </span>
        ) : null}
      </div>
      {inlineValue ? (
        <motion.span
          key={valueKey}
          data-slot="slider-inline-value"
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0.7,
                  scale: 0.95,
                  filter: useBlur ? "blur(1.5px)" : "blur(0px)",
                }
          }
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: duration * 0.75, ease: VENUMITY_EASE }}
          className="shrink-0 rounded-md border border-border bg-secondary/70 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-foreground"
        >
          {displayText}
        </motion.span>
      ) : null}
    </div>
  );
}

/* ─── Sub-Part 2: Track Layers (Buffer, Ticks, Origin, Fill) ─── */

function SliderTicks({
  showTicks,
  min,
  max,
  step,
  tickCount,
}: {
  showTicks: boolean;
  min: number;
  max: number;
  step: number;
  tickCount?: number;
}) {
  if (!showTicks) return null;
  const ticks = getTickPercentages(min, max, step, tickCount);

  return (
    <div
      aria-hidden="true"
      data-slot="slider-ticks"
      className="pointer-events-none absolute inset-x-1 top-1/2 -translate-y-1/2"
    >
      {ticks.map((pct) => (
        <span
          key={pct}
          style={{ left: `${pct}%` }}
          className="absolute top-1/2 h-2 w-px -translate-x-1/2 -translate-y-1/2 bg-foreground/25"
        />
      ))}
    </div>
  );
}

function SliderBufferBar({
  bufferedValue,
  min,
  max,
  reduceMotion,
}: {
  bufferedValue?: number;
  min: number;
  max: number;
  reduceMotion: boolean;
}) {
  if (bufferedValue === undefined || max <= min) return null;
  const clampedBuffer = Math.min(max, Math.max(min, bufferedValue));
  const bufferPct = ((clampedBuffer - min) / (max - min)) * 100;

  return (
    <motion.span
      aria-hidden="true"
      data-slot="slider-buffer"
      initial={false}
      animate={{ width: `${Math.max(0, Math.min(100, bufferPct))}%` }}
      transition={
        reduceMotion
          ? { duration: 0.08 }
          : { duration: 0.35, ease: VENUMITY_EASE }
      }
      className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-foreground/20"
    />
  );
}

function SliderOriginMarker({ originPct }: { originPct?: number }) {
  if (originPct === undefined) return null;

  return (
    <span
      aria-hidden="true"
      data-slot="slider-origin"
      style={{ left: `${originPct}%` }}
      className="pointer-events-none absolute top-1/2 z-20 h-3 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/45"
    />
  );
}

function SliderProgressFill({
  tone,
  striped,
  animatedStripes,
  stripeDuration = 0.3,
  reduceMotion,
  centerOrigin,
  value,
  min,
  max,
  className,
}: {
  tone: SliderTone;
  striped?: boolean;
  animatedStripes?: boolean;
  stripeDuration?: number;
  reduceMotion: boolean;
  centerOrigin?: number;
  value?: number;
  min?: number;
  max?: number;
  className?: string;
}) {
  const hasCenterOrigin =
    centerOrigin !== undefined &&
    value !== undefined &&
    min !== undefined &&
    max !== undefined &&
    max > min;

  const centerStyle = React.useMemo(() => {
    if (!hasCenterOrigin) return undefined;
    const originPct = ((centerOrigin - min) / (max - min)) * 100;
    const valPct = ((value - min) / (max - min)) * 100;
    const left = Math.min(originPct, valPct);
    const width = Math.abs(valPct - originPct);
    return {
      left: `${Math.max(0, Math.min(100, left))}%`,
      width: `${Math.max(0, Math.min(100, width))}%`,
      right: "auto",
    } as React.CSSProperties;
  }, [centerOrigin, hasCenterOrigin, max, min, value]);

  const cornerRoundingClass = React.useMemo(() => {
    if (!hasCenterOrigin) return "rounded-full";
    if (value > centerOrigin) {
      return "rounded-l-none rounded-r-full";
    }
    if (value < centerOrigin) {
      return "rounded-l-full rounded-r-none";
    }
    return "rounded-none";
  }, [centerOrigin, hasCenterOrigin, value]);

  const shouldAnimate = Boolean(striped && animatedStripes && !reduceMotion);

  const stripeTileStyle: React.CSSProperties = {
    "--stripe-duration": `${stripeDuration}s`,
    backgroundImage:
      "repeating-linear-gradient(135deg, currentColor 0px, currentColor 6px, transparent 6px, transparent 12px)",
    backgroundSize: "16.9705627px 16.9705627px",
    backgroundRepeat: "repeat",
  } as React.CSSProperties;

  return (
    <BaseSlider.Indicator
      data-slot="slider-indicator"
      style={centerStyle}
      className={cn(
        "relative z-1 overflow-hidden transition-colors duration-150",
        cornerRoundingClass,
        FILL_TONES[tone],
        className,
      )}
    >
      {striped ? (
        <span
          aria-hidden="true"
          style={stripeTileStyle}
          data-slot="slider-stripes"
          className={cn(
            "pointer-events-none absolute inset-0 size-full text-background/35",
            shouldAnimate && "animate-slider-stripe",
          )}
        />
      ) : null}
    </BaseSlider.Indicator>
  );
}

/* ─── Sub-Part 3: Thumb & Floating Bubble ─────────────────────── */

function TooltipNumberReadout({
  display,
  reduceMotion,
  duration,
  useBlur,
  index = 0,
}: {
  display: (v: number) => string;
  reduceMotion: boolean;
  duration: number;
  useBlur: boolean;
  index?: number;
}) {
  return (
    <BaseSlider.Value className="text-inherit">
      {(_formatted, values) => {
        const current = values[index] ?? 0;
        const text = display(current);

        return (
          <motion.span
            key={text}
            data-slot="slider-bubble-value"
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0.65,
                    scale: 0.92,
                    filter: useBlur ? "blur(3px)" : "blur(0px)",
                  }
            }
            animate={{
              opacity: 1,
              scale: 1,
              filter: "blur(0px)",
            }}
            transition={{
              duration: duration * 0.75,
              ease: VENUMITY_EASE,
            }}
            className="inline-block tabular-nums"
          >
            {text}
          </motion.span>
        );
      }}
    </BaseSlider.Value>
  );
}

function ThumbBubble({
  showValue,
  isHovered,
  display,
  reduceMotion,
  duration,
  useBlur,
  index = 0,
}: {
  showValue: SliderTooltipMode;
  isHovered: boolean;
  display: (v: number) => string;
  reduceMotion: boolean;
  duration: number;
  useBlur: boolean;
  index?: number;
}) {
  const shouldShow = showValue === true || (showValue === "hover" && isHovered);

  return (
    <AnimatePresence initial={false}>
      {shouldShow ? (
        <motion.span
          key="slider-bubble"
          data-slot="slider-bubble"
          initial={
            reduceMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  y: 4,
                  scale: 0.92,
                  filter: useBlur ? "blur(3px)" : "blur(0px)",
                }
          }
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          exit={
            reduceMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  y: 3,
                  scale: 0.92,
                  filter: useBlur ? "blur(3px)" : "blur(0px)",
                }
          }
          transition={{ duration: duration * 0.85, ease: VENUMITY_EASE }}
          className={cn(
            "pointer-events-none absolute -top-7.5 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap",
            "rounded-md border border-border bg-card px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-foreground shadow-sm",
          )}
        >
          <TooltipNumberReadout
            display={display}
            reduceMotion={reduceMotion}
            duration={duration}
            useBlur={useBlur}
            index={index}
          />
        </motion.span>
      ) : null}
    </AnimatePresence>
  );
}

function SliderThumbItem({
  index,
  size,
  thumbShape,
  ariaLabel,
  showValue,
  isHovered,
  display,
  reduceMotion,
  duration,
  useBlur,
  disabled,
  thumbClassName,
}: {
  index?: number;
  size: SliderSize;
  thumbShape: SliderThumbShape;
  ariaLabel: string;
  showValue: SliderTooltipMode;
  isHovered: boolean;
  display: (v: number) => string;
  reduceMotion: boolean;
  duration: number;
  useBlur: boolean;
  disabled?: boolean;
  thumbClassName?: string;
}) {
  return (
    <BaseSlider.Thumb
      index={index}
      data-slot="slider-thumb"
      data-shape={thumbShape}
      getAriaLabel={() => ariaLabel}
      className={cn(
        "relative z-20 box-border shrink-0 outline-none hover:ring-foreground/20 active:ring-foreground/20",
        "cursor-grab data-dragging:cursor-grabbing",
        "data-disabled:cursor-not-allowed",
        THUMB_SHAPES[thumbShape][size],
        thumbClassName,
      )}
    >
      <motion.span
        initial={false}
        whileHover={reduceMotion || disabled ? undefined : { scale: 1.08 }}
        whileTap={reduceMotion || disabled ? undefined : { scale: 0.92 }}
        transition={reduceMotion ? { duration: 0.06 } : THUMB_SPRING}
        className={cn(
          "relative z-20 flex size-full items-center justify-center",
          THUMB_SHAPES[thumbShape][size],
          "border-[1.5px] border-background bg-foreground shadow-sm",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        )}
      >
        <ThumbBubble
          showValue={showValue}
          isHovered={isHovered}
          display={display}
          reduceMotion={reduceMotion}
          duration={duration}
          useBlur={useBlur}
          index={index ?? 0}
        />
      </motion.span>
    </BaseSlider.Thumb>
  );
}

/* ─── Sub-Part 4: Leading / Trailing Icons & Stepper Controls ─── */

function SliderIconSlot({
  size,
  children,
  slot,
}: {
  size: SliderSize;
  children?: React.ReactNode;
  slot: "leading" | "trailing";
}) {
  if (!children) return null;

  return (
    <span
      data-slot={`slider-${slot}`}
      className={cn(
        "inline-flex shrink-0 items-center justify-center leading-none text-muted-foreground transition-colors duration-150 [&_svg]:block [&_svg]:shrink-0",
        CONTROL_SIZES[size],
      )}
    >
      {children}
    </span>
  );
}

function SliderStepControls({
  size,
  min,
  max,
  step,
  currentValue,
  draftInput,
  setDraftInput,
  setInternalValue,
  isControlled,
  commitNumericValue,
  onValueChange,
  ariaLabel,
  disabled,
  reduceMotion,
}: {
  size: SliderSize;
  min: number;
  max: number;
  step: number;
  currentValue: number;
  draftInput: string;
  setDraftInput: React.Dispatch<React.SetStateAction<string>>;
  setInternalValue: React.Dispatch<React.SetStateAction<number>>;
  isControlled: boolean;
  commitNumericValue: (raw: number) => void;
  onValueChange?: (value: number) => void;
  ariaLabel: string;
  disabled: boolean;
  reduceMotion: boolean;
}) {
  return (
    <div
      data-slot="slider-controls"
      className={cn("flex shrink-0 items-center gap-2", CONTROL_SIZES[size])}
    >
      <motion.button
        type="button"
        aria-label="Decrease value"
        disabled={disabled || currentValue <= min}
        whileTap={
          reduceMotion || disabled || currentValue <= min
            ? undefined
            : { scale: 0.92 }
        }
        transition={MICRO_TAP_SPRING}
        onClick={() => commitNumericValue(currentValue - step)}
        className={cn(
          "inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-foreground transition-colors",
          "hover:bg-secondary/80 disabled:cursor-not-allowed disabled:opacity-45",
        )}
      >
        <Minus className="size-3.5" />
      </motion.button>
      <motion.button
        type="button"
        aria-label="Increase value"
        disabled={disabled || currentValue >= max}
        whileTap={
          reduceMotion || disabled || currentValue >= max
            ? undefined
            : { scale: 0.92 }
        }
        transition={MICRO_TAP_SPRING}
        onClick={() => commitNumericValue(currentValue + step)}
        className={cn(
          "inline-flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-foreground transition-colors",
          "hover:bg-secondary/80 disabled:cursor-not-allowed disabled:opacity-45",
        )}
      >
        <Plus className="size-3.5" />
      </motion.button>
      <input
        type="number"
        aria-label={`${ariaLabel} numeric value`}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        value={draftInput}
        onChange={(e) => {
          const rawStr = e.target.value;
          setDraftInput(rawStr);
          const parsed = Number(rawStr);
          if (
            rawStr.trim() !== "" &&
            !Number.isNaN(parsed) &&
            parsed >= min &&
            parsed <= max
          ) {
            const snapped = clampValue(parsed, min, max, step);
            if (!isControlled) setInternalValue(snapped);
            onValueChange?.(snapped);
          }
        }}
        onBlur={() => commitNumericValue(Number(draftInput))}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            commitNumericValue(Number(draftInput));
          }
        }}
        className={cn(
          "h-7 w-16 shrink-0 rounded-md border border-border bg-card px-2 text-right text-xs font-medium tabular-nums text-foreground outline-none transition-colors",
          "focus:border-foreground/40 focus:ring-2 focus:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-45",
        )}
      />
    </div>
  );
}

/* ─── Sub-Part 5: Footer (Marks & Min/Max Bounds) ────────────── */

function SliderMarksRow({
  marks,
  min,
  max,
  currentValues,
  onSelectMark,
  disabled,
}: {
  marks?: SliderMark[];
  min: number;
  max: number;
  currentValues: number[];
  onSelectMark?: (value: number) => void;
  disabled?: boolean;
}) {
  if (!marks?.length || max <= min) return null;

  return (
    <div
      data-slot="slider-marks"
      className="relative h-3 w-full select-none"
    >
      {marks.map((mark) => {
        const clamped = Math.min(max, Math.max(min, mark.value));
        const pct = ((clamped - min) / (max - min)) * 100;
        const isActive = currentValues.some((v) => v === clamped);

        return (
          <button
          type="button"
          key={mark.value}
            disabled={disabled}
            style={{ left: `${pct}%` }}
            onClick={() => onSelectMark?.(clamped)}
            className={cn(
              "absolute top-0 -translate-x-1/2 text-[11px] tabular-nums transition-colors duration-150",
              "hover:text-foreground disabled:pointer-events-none",
              isActive
                ? "font-medium text-foreground"
                : "text-muted-foreground",
            )}
          >
            {mark.label ?? mark.value}
          </button>
        );
      })}
    </div>
  );
}

function SliderFooter({
  marks,
  showBounds,
  min,
  max,
  currentValues,
  onSelectMark,
  display,
  disabled,
}: {
  marks?: SliderMark[];
  showBounds?: boolean;
  min: number;
  max: number;
  currentValues: number[];
  onSelectMark?: (value: number) => void;
  display: (v: number) => string;
  disabled?: boolean;
}) {
  const hasMarks = Boolean(marks?.length && max > min);
  const hasBounds = Boolean(showBounds && !hasMarks);

  if (!hasMarks && !hasBounds) return null;

  return (
    <div data-slot="slider-footer" className="w-full">
      {hasMarks ? (
        <SliderMarksRow
          marks={marks}
          min={min}
          max={max}
          currentValues={currentValues}
          onSelectMark={onSelectMark}
          disabled={disabled}
        />
      ) : null}
      {hasBounds ? (
        <div
          data-slot="slider-bounds"
          className="mt-1 flex items-center justify-between text-[11px] tabular-nums text-muted-foreground"
        >
          <span>{display(min)}</span>
          <span>{display(max)}</span>
        </div>
      ) : null}
    </div>
  );
}

/* ─── <Slider> — single thumb ───────────────────────────────── */

export interface SliderProps {
  className?: string;
  containerClassName?: string;
  trackClassName?: string;
  thumbClassName?: string;
  value?: number;
  defaultValue?: number;
  /** Preloaded/buffered position along the track (e.g. YouTube buffer bar). */
  bufferedValue?: number;
  min?: number;
  max?: number;
  step?: number;
  size?: SliderSize;
  tone?: SliderTone;
  thumbShape?: SliderThumbShape;
  showTicks?: boolean;
  tickCount?: number;
  marks?: SliderMark[];
  centerOrigin?: number;
  striped?: boolean;
  animatedStripes?: boolean;
  /** Duration in seconds for one full stripe loop. Defaults to `0.3`. */
  stripeDuration?: number;
  inlineValue?: boolean;
  showBounds?: boolean;
  /** Renders - / + buttons and a synced number input alongside the slider. */
  withControls?: boolean;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  disabled?: boolean;
  showValue?: SliderTooltipMode;
  formatValue?: (value: number) => string;
  onValueChange?: (value: number) => void;
  onValueCommit?: (value: number) => void;
  /** Alias of `onValueCommit` matching Base UI's naming. */
  onValueCommitted?: (value: number) => void;
  label?: React.ReactNode;
  ariaLabel?: string;
  description?: React.ReactNode;
  animated?: boolean;
  motionConfig?: SliderMotionConfig;
  name?: string;
  id?: string;
}

export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  (
    {
      className,
      containerClassName,
      trackClassName,
      thumbClassName,
      value,
      defaultValue = 0,
      bufferedValue,
      min = 0,
      max = 100,
      step = 1,
      size = "md",
      tone = "brand",
      thumbShape = "circle",
      showTicks = false,
      tickCount,
      marks,
      centerOrigin,
      striped = false,
      animatedStripes = true,
      stripeDuration = 0.3,
      inlineValue = false,
      showBounds = false,
      withControls = false,
      leading,
      trailing,
      disabled = false,
      showValue = true,
      formatValue,
      onValueChange,
      onValueCommit,
      onValueCommitted,
      label,
      ariaLabel = "Slider",
      description,
      animated = true,
      motionConfig,
      name,
      id,
    },
    ref,
  ) => {
    const reactId = React.useId();
    const sliderId = id ?? `venumity-slider-${reactId}`;
    const systemReducedMotion = useReducedMotion();
    const reduceMotion = !animated || Boolean(systemReducedMotion);
    const duration = motionConfig?.duration ?? 0.2;
    const useBlur = motionConfig?.blur ?? true;
    const [isHovered, setIsHovered] = React.useState(false);

    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = React.useState(defaultValue);
    const currentValue = isControlled ? value : internalValue;
    const [draftInput, setDraftInput] = React.useState(String(currentValue));

    React.useEffect(() => {
      const timeoutId = setTimeout(() => {
        setDraftInput(String(currentValue));
      }, 300);
      return () => clearTimeout(timeoutId);
    }, [currentValue]);

    const display = (v: number) =>
      formatValue ? formatValue(v) : `${Math.round(v)}`;

    const commitNumericValue = React.useCallback(
      (raw: number) => {
        if (Number.isNaN(raw)) {
          setDraftInput(String(currentValue));
          return;
        }
        const next = clampValue(raw, min, max, step);
        if (!isControlled) setInternalValue(next);
        setDraftInput(String(next));
        onValueChange?.(next);
        onValueCommit?.(next);
        onValueCommitted?.(next);
      },
      [
        currentValue,
        isControlled,
        max,
        min,
        onValueChange,
        onValueCommit,
        onValueCommitted,
        step,
      ],
    );

    const handleChange = React.useCallback(
      (next: number) => {
        if (!isControlled) setInternalValue(next);
        setDraftInput(String(next));
        onValueChange?.(next);
      },
      [isControlled, onValueChange],
    );

    const originMarkerPct =
      centerOrigin !== undefined && max > min
        ? ((centerOrigin - min) / (max - min)) * 100
        : undefined;

    return (
      <div
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
        onFocus={() => setIsHovered(true)}
        onBlur={() => setIsHovered(false)}
        className={cn(
          "flex flex-col gap-1 w-full",
          containerClassName,
        )}
      >
        <SliderHeader
          id={sliderId}
          label={label}
          description={description}
          inlineValue={inlineValue}
          displayText={display(currentValue)}
          valueKey={Math.round(currentValue * 100)}
          reduceMotion={reduceMotion}
          duration={duration}
          useBlur={useBlur}
        />

        <div data-slot="slider-body" className="flex w-full flex-col">
          <div
            data-slot="slider-track-row"
            className="flex w-full items-center gap-2.5"
          >
            <SliderIconSlot size={size} slot="leading">
              {leading}
            </SliderIconSlot>

            <div className="min-w-0 flex-1">
              <BaseSlider.Root
                data-slot="slider"
                ref={ref}
                value={currentValue}
                min={min}
                max={max}
                step={step}
                disabled={disabled}
                name={name}
                id={sliderId}
                onValueChange={(next) => handleChange(next as number)}
                onValueCommitted={(next) => {
                  const numeric = next as number;
                  onValueCommit?.(numeric);
                  onValueCommitted?.(numeric);
                }}
                className={cn(
                  "relative w-full select-none touch-none focus-visible:outline-none",
                  disabled && "pointer-events-none opacity-45",
                  className,
                )}
              >
                <BaseSlider.Control
                  className={cn(
                    "relative flex w-full touch-none items-center select-none",
                    CONTROL_SIZES[size],
                  )}
                >
                  <BaseSlider.Track
                    data-slot="slider-track"
                    className={cn(
                      "relative w-full grow rounded-full border border-border/70 bg-secondary",
                      "data-disabled:cursor-not-allowed",
                      TRACK_SIZES[size],
                      trackClassName,
                    )}
                  >
                    <SliderBufferBar
                      bufferedValue={bufferedValue}
                      min={min}
                      max={max}
                      reduceMotion={reduceMotion}
                    />
                    <SliderTicks
                      showTicks={showTicks}
                      min={min}
                      max={max}
                      step={step}
                      tickCount={tickCount}
                    />
                    <SliderOriginMarker originPct={originMarkerPct} />
                    <SliderProgressFill
                      tone={tone}
                      striped={striped}
                      animatedStripes={animatedStripes}
                      stripeDuration={stripeDuration}
                      reduceMotion={reduceMotion}
                      centerOrigin={centerOrigin}
                      value={currentValue}
                      min={min}
                      max={max}
                      className="absolute inset-y-0 left-0"
                    />
                  </BaseSlider.Track>
                  <SliderThumbItem
                    size={size}
                    thumbShape={thumbShape}
                    ariaLabel={ariaLabel}
                    showValue={showValue}
                    isHovered={isHovered}
                    display={display}
                    reduceMotion={reduceMotion}
                    duration={duration}
                    useBlur={useBlur}
                    disabled={disabled}
                    thumbClassName={thumbClassName}
                  />
                </BaseSlider.Control>
              </BaseSlider.Root>
            </div>

            <SliderIconSlot size={size} slot="trailing">
              {trailing}
            </SliderIconSlot>

            {withControls ? (
              <SliderStepControls
                size={size}
                min={min}
                max={max}
                step={step}
                currentValue={currentValue}
                draftInput={draftInput}
                setDraftInput={setDraftInput}
                setInternalValue={setInternalValue}
                isControlled={isControlled}
                commitNumericValue={commitNumericValue}
                onValueChange={onValueChange}
                ariaLabel={ariaLabel}
                disabled={disabled}
                reduceMotion={reduceMotion}
              />
            ) : null}
          </div>

          {marks?.length || showBounds ? (
            <div
              data-slot="slider-footer-row"
              className={cn(
                "flex w-full items-center gap-2.5",
                leading && "pl-[calc(--spacing(6)+(--spacing(2)))]",
                withControls && "pr-[calc(--spacing(20)+(--spacing(2)))]",
                !withControls &&
                  trailing &&
                  "pr-[calc(--spacing(6)+(--spacing(2)))]",
              )}
            >
              <div className="min-w-0 flex-1">
                <SliderFooter
                  marks={marks}
                  showBounds={showBounds}
                  min={min}
                  max={max}
                  currentValues={[currentValue]}
                  onSelectMark={(val) => commitNumericValue(val)}
                  display={display}
                  disabled={disabled}
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    );
  },
);
Slider.displayName = "Slider";

/* ─── <SliderRange> — dual thumb ────────────────────────────── */

export interface SliderRangeProps {
  className?: string;
  containerClassName?: string;
  trackClassName?: string;
  thumbClassName?: string;
  value?: [number, number];
  defaultValue?: [number, number];
  min?: number;
  max?: number;
  step?: number;
  minDistance?: number;
  size?: SliderSize;
  tone?: SliderTone;
  thumbShape?: SliderThumbShape;
  showTicks?: boolean;
  tickCount?: number;
  marks?: SliderMark[];
  striped?: boolean;
  animatedStripes?: boolean;
  /** Duration in seconds for one full stripe loop. Defaults to `0.3`. */
  stripeDuration?: number;
  inlineValue?: boolean;
  showBounds?: boolean;
  disabled?: boolean;
  showValue?: SliderTooltipMode;
  formatValue?: (value: number) => string;
  onValueChange?: (value: [number, number]) => void;
  onValueCommit?: (value: [number, number]) => void;
  /** Alias of `onValueCommit` matching Base UI's naming. */
  onValueCommitted?: (value: [number, number]) => void;
  label?: React.ReactNode;
  ariaLabel?: string;
  description?: React.ReactNode;
  animated?: boolean;
  motionConfig?: SliderMotionConfig;
  name?: string;
  id?: string;
}

export const SliderRange = React.forwardRef<HTMLDivElement, SliderRangeProps>(
  (
    {
      className,
      containerClassName,
      trackClassName,
      thumbClassName,
      value,
      defaultValue = [25, 75],
      min = 0,
      max = 100,
      step = 1,
      minDistance = 0,
      size = "md",
      tone = "brand",
      thumbShape = "circle",
      showTicks = false,
      tickCount,
      marks,
      striped = false,
      animatedStripes = true,
      stripeDuration = 0.3,
      inlineValue = false,
      showBounds = false,
      disabled = false,
      showValue = true,
      formatValue,
      onValueChange,
      onValueCommit,
      onValueCommitted,
      label,
      ariaLabel = "Range slider",
      description,
      animated = true,
      motionConfig,
      name,
      id,
    },
    ref,
  ) => {
    const reactId = React.useId();
    const sliderId = id ?? `venumity-slider-range-${reactId}`;
    const systemReducedMotion = useReducedMotion();
    const reduceMotion = !animated || Boolean(systemReducedMotion);
    const duration = motionConfig?.duration ?? 0.2;
    const useBlur = motionConfig?.blur ?? true;
    const [isHovered, setIsHovered] = React.useState(false);

    const isControlled = value !== undefined;
    const [internalRange, setInternalRange] =
      React.useState<[number, number]>(defaultValue);
    const currentRange = isControlled ? value : internalRange;

    const minStepsBetweenValues = computeMinSteps(minDistance, step);
    const display = (v: number) =>
      formatValue ? formatValue(v) : `${Math.round(v)}`;

    const handleChange = React.useCallback(
      (next: [number, number]) => {
        const snapped: [number, number] = [
          clampValue(next[0], min, max, step),
          clampValue(next[1], min, max, step),
        ];
        if (!isControlled) setInternalRange(snapped);
        onValueChange?.(snapped);
      },
      [isControlled, max, min, onValueChange, step],
    );

    return (
      <div
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
        onFocus={() => setIsHovered(true)}
        onBlur={() => setIsHovered(false)}
        className={cn(
          "flex flex-col gap-1 w-full",
          containerClassName,
        )}
      >
        <SliderHeader
          id={sliderId}
          label={label}
          description={description}
          inlineValue={inlineValue}
          displayText={`${display(currentRange[0])} – ${display(currentRange[1])}`}
          valueKey={`${currentRange[0]}-${currentRange[1]}`}
          reduceMotion={reduceMotion}
          duration={duration}
          useBlur={useBlur}
        />

        <div data-slot="slider-rail-column" className="flex w-full flex-col">
          <BaseSlider.Root
            data-slot="slider-range"
            ref={ref}
            value={currentRange}
            min={min}
            max={max}
            step={step}
            minStepsBetweenValues={minStepsBetweenValues}
            disabled={disabled}
            name={name}
            id={sliderId}
            onValueChange={(next) => handleChange(next as [number, number])}
            onValueCommitted={(next) => {
              const raw = next as [number, number];
              const range: [number, number] = [
                clampValue(raw[0], min, max, step),
                clampValue(raw[1], min, max, step),
              ];
              onValueCommit?.(range);
              onValueCommitted?.(range);
            }}
            className={cn(
              "relative w-full select-none touch-none focus-visible:outline-none",
              disabled && "pointer-events-none opacity-45",
              className,
            )}
          >
            <BaseSlider.Control
              className={cn(
                "relative flex w-full touch-none items-center select-none",
                CONTROL_SIZES[size],
              )}
            >
              <BaseSlider.Track
                data-slot="slider-track"
                className={cn(
                  "relative w-full grow rounded-full border border-border/70 bg-secondary",
                  "data-disabled:cursor-not-allowed",
                  TRACK_SIZES[size],
                  trackClassName,
                )}
              >
                <SliderTicks
                  showTicks={showTicks}
                  min={min}
                  max={max}
                  step={step}
                  tickCount={tickCount}
                />
                <SliderProgressFill
                  tone={tone}
                  striped={striped}
                  animatedStripes={animatedStripes}
                  stripeDuration={stripeDuration}
                  reduceMotion={reduceMotion}
                  className="absolute inset-y-0"
                />
              </BaseSlider.Track>
              <SliderThumbItem
                index={0}
                size={size}
                thumbShape={thumbShape}
                ariaLabel={`${ariaLabel} minimum`}
                showValue={showValue}
                isHovered={isHovered}
                display={display}
                reduceMotion={reduceMotion}
                duration={duration}
                useBlur={useBlur}
                disabled={disabled}
                thumbClassName={thumbClassName}
              />
              <SliderThumbItem
                index={1}
                size={size}
                thumbShape={thumbShape}
                ariaLabel={`${ariaLabel} maximum`}
                showValue={showValue}
                isHovered={isHovered}
                display={display}
                reduceMotion={reduceMotion}
                duration={duration}
                useBlur={useBlur}
                disabled={disabled}
                thumbClassName={thumbClassName}
              />
            </BaseSlider.Control>
          </BaseSlider.Root>

          <SliderFooter
            marks={marks}
            showBounds={showBounds}
            min={min}
            max={max}
            currentValues={currentRange}
            display={display}
            disabled={disabled}
          />
        </div>
      </div>
    );
  },
);
SliderRange.displayName = "SliderRange";

/* ─── <SliderGroup> — staggered container ───────────────────── */

export interface SliderGroupProps extends React.HTMLAttributes<HTMLFieldSetElement> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  divided?: boolean;
  animated?: boolean;
  motionConfig?: SliderMotionConfig;
}

export function SliderGroup({
  label,
  description,
  children,
  divided = true,
  animated = true,
  motionConfig,
  className,
  ...props
}: SliderGroupProps) {
  const systemReducedMotion = useReducedMotion();
  const reduceMotion = !animated || Boolean(systemReducedMotion);
  const duration = motionConfig?.duration ?? 0.24;
  const stagger = motionConfig?.stagger ?? 0.05;
  const useBlur = motionConfig?.blur ?? true;

  const items = React.Children.toArray(children);

  return (
    <fieldset className={cn("space-y-5", className)} {...props}>
      {label || description ? (
        <div>
          {label ? (
            <legend className="text-sm font-semibold tracking-tight text-foreground">
              {label}
            </legend>
          ) : null}
          {description ? (
            <p className="text-xs text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
      ) : null}
      <div
        className={cn(
          divided &&
            "divide-y divide-border overflow-hidden rounded-xl border border-border bg-card",
          !divided && "space-y-4",
        )}
      >
        {items.map((child, idx) => (
          <motion.div
            key={(child as React.ReactElement)?.key ?? idx}
            data-slot="slider-group-item"
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: 5,
                    scale: 0.99,
                    filter: useBlur ? "blur(3px)" : "blur(0px)",
                  }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            transition={{
              duration,
              delay: reduceMotion ? 0 : idx * stagger,
              ease: VENUMITY_EASE,
            }}
            className={cn(divided && "p-4")}
          >
            {child}
          </motion.div>
        ))}
      </div>
    </fieldset>
  );
}

/* ─── <SliderCard> — built-in card wrapper ───────────────── */

export interface SliderCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function SliderCard({ children, className, ...props }: SliderCardProps) {
  return (
    <div
      data-slot="slider-card"
      className={cn("p-5 bg-card border border-border shadow-md rounded-xl", className)}
      {...props}
    >
      {children}
    </div>
  );
}
