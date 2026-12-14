"use client";

import * as React from "react";
import { OTPField } from "@base-ui/react/otp-field";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type InputOtpMode = "numeric" | "alphanumeric";
export type InputOtpSize = "sm" | "md" | "lg";
export type InputOtpStatus = "default" | "error" | "success";
export type InputOtpSlotState = "default" | "valid" | "invalid";

export interface InputOtpMotionConfig {
  duration?: number;
  stagger?: number;
  blur?: boolean;
}

const VENUMITY_EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

const SLOT_ENTRY_SPRING = {
  type: "spring" as const,
  stiffness: 520,
  damping: 26,
  mass: 0.65,
};

const SLOT_CHAR_SPRING = {
  type: "spring" as const,
  stiffness: 620,
  damping: 24,
  mass: 0.55,
};

const SLOT_SIZES: Record<
  InputOtpSize,
  { slot: string; shell: string; badge: string }
> = {
  sm: {
    slot: "size-8 text-sm rounded-md",
    shell: "rounded-lg",
    badge: "rounded-lg",
  },
  md: {
    slot: "size-10 text-base rounded-md",
    shell: "rounded-lg",
    badge: "rounded-lg",
  },
  lg: {
    slot: "size-11 text-lg rounded-md",
    shell: "rounded-lg",
    badge: "rounded-xl",
  },
};

const SEPARATOR_SIZES: Record<InputOtpSize, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
};

const INVALID_CHAR_FEEDBACK_MS = 1600;

function invalidCharMessage(mode: InputOtpMode): string {
  return mode === "numeric" ? "Digits only." : "Letters and numbers only.";
}

function resolveGroups(length: number, groups?: number[]): number[] {
  if (groups?.length) {
    const sum = groups.reduce((total, size) => total + size, 0);
    if (sum === length) return groups;
  }
  return [length];
}

function buildGroupRanges(groups: number[]): Array<[number, number]> {
  const ranges: Array<[number, number]> = [];
  let cursor = 0;
  for (const size of groups) {
    ranges.push([cursor, cursor + size]);
    cursor += size;
  }
  return ranges;
}

/* ─── Sub-Part 1: Header (Label & Inline Action) ────────────── */

function OtpHeader({
  id,
  labelId,
  label,
  action,
  disabled,
  labelClassName,
}: {
  id: string;
  labelId?: string;
  label?: React.ReactNode;
  action?: React.ReactNode;
  disabled: boolean;
  labelClassName?: string;
}) {
  if (!label && !action) return null;

  return (
    <div
      data-slot="input-otp-header"
      className="flex items-center justify-between gap-2"
    >
      {label ? (
        <label
          id={labelId}
          htmlFor={id}
          className={cn(
            "text-sm font-medium leading-none tracking-tight text-foreground",
            disabled && "text-muted-foreground",
            labelClassName,
          )}
        >
          {label}
        </label>
      ) : (
        <span />
      )}
      {action ? (
        <div data-slot="input-otp-action" className="shrink-0">
          {action}
        </div>
      ) : null}
    </div>
  );
}

/* ─── Sub-Part 2: Slot Shell & Slot Item ──────────────────── */

function OtpSlotShell({
  children,
  inputSize,
  noShell,
  shellClassName,
  slotState,
  displayStatus,
}: {
  children: React.ReactNode;
  inputSize: InputOtpSize;
  noShell?: boolean;
  shellClassName?: string;
  slotState: InputOtpSlotState;
  displayStatus: InputOtpStatus;
}) {
  if (noShell) return <>{children}</>;

  const shellStateBorder =
    slotState === "valid"
      ? "border-emerald-500/35"
      : slotState === "invalid"
        ? "border-destructive/35"
        : displayStatus === "error"
          ? "border-destructive/30"
          : displayStatus === "success"
            ? "border-emerald-500/30"
            : "border-foreground/15";

  return (
    <div
      data-slot="input-otp-slot-shell"
      className={cn(
        "inline-flex w-fit items-center justify-center border p-px transition-colors duration-150",
        SLOT_SIZES[inputSize].shell,
        shellStateBorder,
        shellClassName,
      )}
    >
      {children}
    </div>
  );
}

function OtpSlotItem({
  index,
  length,
  inputSize,
  slotState,
  displayStatus,
  isFilled,
  isJustTyped,
  isFieldDisabled,
  readOnly,
  autoFocus,
  noShell,
  shellClassName,
  slotClassName,
  reduceMotion,
  loading,
  stagger,
  useBlur,
  assignFirstRef,
}: {
  index: number;
  length: number;
  inputSize: InputOtpSize;
  slotState: InputOtpSlotState;
  displayStatus: InputOtpStatus;
  isFilled: boolean;
  isJustTyped: boolean;
  isFieldDisabled: boolean;
  readOnly: boolean;
  autoFocus: boolean;
  noShell?: boolean;
  shellClassName?: string;
  slotClassName?: string;
  reduceMotion: boolean;
  loading: boolean;
  stagger: number;
  useBlur: boolean;
  assignFirstRef: (node: HTMLInputElement | null) => void;
}) {
  const slotStateClass =
    slotState === "valid"
      ? "border-emerald-500/70 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/25"
      : slotState === "invalid"
        ? "border-destructive/75 bg-destructive/10 text-destructive focus:border-destructive focus:ring-destructive/25"
        : displayStatus === "error"
          ? "border-destructive/60 focus:border-destructive focus:ring-destructive/20"
          : displayStatus === "success"
            ? "border-emerald-500/50 focus:border-emerald-500 focus:ring-emerald-500/20"
            : isFilled
              ? "border-foreground/30 bg-secondary/60 text-foreground focus:border-foreground/45 focus:ring-foreground/15"
              : "border-border bg-card text-foreground focus:border-foreground/40 focus:ring-foreground/15";

  const fieldNode = (
    <OTPField.Input
      ref={index === 0 ? assignFirstRef : undefined}
      autoFocus={autoFocus && index === 0 && !readOnly}
      aria-label={
        index === 0 ? undefined : `Character ${index + 1} of ${length}`
      }
      render={(inputProps, state) => (
        <input
          {...inputProps}
          data-slot="input-otp-slot"
          data-filled={state.filled ? "" : undefined}
          data-slot-state={slotState}
          className={cn(
            "relative inline-flex items-center justify-center border text-center font-medium tabular-nums shadow-md/10 outline-none select-none",
            "transition-colors duration-150",
            "focus:z-10 focus:ring-2 focus:ring-offset-2 focus:ring-offset-background",
            slotStateClass,
            isFieldDisabled && "cursor-not-allowed opacity-45",
            readOnly && "cursor-default",
            SLOT_SIZES[inputSize].slot,
            slotClassName,
            inputProps.className,
          )}
        />
      )}
    />
  );

  return (
    <motion.span
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 5,
              scale: 0.94,
              filter: useBlur ? "blur(3px)" : "blur(0px)",
            }
      }
      animate={{
        opacity: loading ? 0.55 : 1,
        y: isJustTyped ? -2 : 0,
        scale: reduceMotion ? 1 : isJustTyped ? 1.08 : isFilled ? 1.02 : 1,
        filter:
          reduceMotion || !useBlur
            ? "blur(0px)"
            : isJustTyped
              ? "blur(0.4px)"
              : "blur(0px)",
      }}
      whileTap={
        reduceMotion || isFieldDisabled || readOnly
          ? undefined
          : { scale: 0.92 }
      }
      transition={
        isJustTyped
          ? SLOT_CHAR_SPRING
          : {
              ...SLOT_ENTRY_SPRING,
              delay: reduceMotion ? 0 : index * stagger,
            }
      }
      className="inline-flex shrink-0"
    >
      <OtpSlotShell
        inputSize={inputSize}
        noShell={noShell}
        shellClassName={shellClassName}
        slotState={slotState}
        displayStatus={displayStatus}
      >
        {fieldNode}
      </OtpSlotShell>
    </motion.span>
  );
}

/* ─── Sub-Part 3: Status Badges & Feedback Message ────────── */

function OtpSuccessBadge({
  active,
  reduceMotion,
  duration,
}: {
  active: boolean;
  reduceMotion: boolean;
  duration: number;
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {active ? (
        <motion.span
          key="otp-success-icon"
          data-slot="input-otp-success-icon"
          aria-hidden="true"
          initial={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.7, filter: "blur(3px)" }
          }
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.7, filter: "blur(3px)" }
          }
          transition={{ duration, ease: VENUMITY_EASE }}
          className="inline-flex size-5 items-center justify-center rounded-full border border-emerald-500/35 bg-emerald-500 text-white shadow-2xs"
        >
          <svg viewBox="0 0 16 16" fill="none" className="size-3">
            <motion.path
              d="M3.5 8.2 6.4 11.1 12.6 4.9"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduceMotion ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: duration * 1.1, ease: VENUMITY_EASE }}
            />
          </svg>
        </motion.span>
      ) : null}
    </AnimatePresence>
  );
}

function OtpErrorBadge({
  active,
  reduceMotion,
  duration,
}: {
  active: boolean;
  reduceMotion: boolean;
  duration: number;
}) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {active ? (
        <motion.span
          key="otp-error-icon"
          data-slot="input-otp-error-icon"
          aria-hidden="true"
          initial={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.7, filter: "blur(3px)" }
          }
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.7, filter: "blur(3px)" }
          }
          transition={{ duration, ease: VENUMITY_EASE }}
          className="inline-flex size-5 items-center justify-center rounded-full border border-destructive/30 bg-destructive text-destructive-foreground shadow-2xs"
        >
          <svg viewBox="0 0 16 16" fill="none" className="size-3">
            <path
              d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </motion.span>
      ) : null}
    </AnimatePresence>
  );
}

function OtpFeedbackMessage({
  activeMessageKey,
  activeMessageContent,
  messageId,
  reduceMotion,
  duration,
  useBlur,
  hintClassName,
}: {
  activeMessageKey: "loading" | "error" | "success" | "invalid" | "hint" | null;
  activeMessageContent: React.ReactNode;
  messageId?: string;
  reduceMotion: boolean;
  duration: number;
  useBlur: boolean;
  hintClassName?: string;
}) {
  return (
    <div aria-live="polite" aria-atomic="true" className="relative min-h-5">
      <AnimatePresence mode="wait" initial={false}>
        {activeMessageKey && activeMessageContent ? (
          <motion.p
            key={activeMessageKey}
            id={messageId}
            role={
              activeMessageKey === "error" || activeMessageKey === "invalid"
                ? "alert"
                : undefined
            }
            initial={
              reduceMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: 3,
                    filter: useBlur ? "blur(3px)" : "blur(0px)",
                  }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: -3,
                    filter: useBlur ? "blur(3px)" : "blur(0px)",
                  }
            }
            transition={{ duration, ease: VENUMITY_EASE }}
            className={cn(
              "text-xs leading-5",
              activeMessageKey === "error" || activeMessageKey === "invalid"
                ? "font-medium text-destructive"
                : activeMessageKey === "success"
                  ? "font-medium text-emerald-600 dark:text-emerald-400"
                  : cn("text-muted-foreground", hintClassName),
            )}
          >
            {activeMessageContent}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* ─── <InputOtp> — core OTP primitive ───────────────────────── */

export interface InputOtpProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "onChange"
> {
  length?: number;
  mode?: InputOtpMode;
  masked?: boolean;
  /** Group sizes for separated layout. Must sum to `length`, e.g. `[3, 3]` -> 123 • 456 */
  groups?: number[];
  /** Character or node between digit groups. Defaults to `•`. */
  separator?: React.ReactNode;
  /** When true, calls `onComplete` once all slots are filled after user input. */
  autoSubmit?: boolean;
  /** Fires when all slots are filled after user input. Requires `autoSubmit`. Never fires on mount with a prefilled value. */
  onComplete?: (value: string) => void;
  /** Fires when all slots are filled after user input, without submitting. Never fires on mount with a prefilled value. */
  onFilled?: (value: string) => void;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Controls overall success/error visuals and which message is shown. */
  status?: InputOtpStatus;
  /** Per-slot status override (`valid` = green, `invalid` = red) for individual box feedback. */
  slotStatuses?: Record<number, InputOtpSlotState>;
  /** Optional expected code to automatically highlight each typed box green or red as characters are entered. */
  expectedValue?: string;
  error?: React.ReactNode;
  success?: React.ReactNode;
  label?: React.ReactNode;
  /** Optional inline action rendered opposite the label (e.g. Paste or Show/Hide toggle). */
  action?: React.ReactNode;
  hint?: React.ReactNode;
  disabled?: boolean;
  /** Locks input without the muted disabled styling — useful for verified / post-submit display. */
  readOnly?: boolean;
  /** Shows a verifying state: locks input, sets `aria-busy`, and pulses slots. */
  loading?: boolean;
  /** Screen-reader + helper copy while `loading` is true. */
  loadingMessage?: React.ReactNode;
  inputSize?: InputOtpSize;
  fullWidth?: boolean;
  noShell?: boolean;
  autoFocus?: boolean;
  name?: string;
  animated?: boolean;
  motionConfig?: InputOtpMotionConfig;
  containerClassName?: string;
  shellClassName?: string;
  slotClassName?: string;
  separatorClassName?: string;
  labelClassName?: string;
  hintClassName?: string;
}

export const InputOtp = React.forwardRef<HTMLInputElement, InputOtpProps>(
  (
    {
      length = 6,
      mode = "numeric",
      masked = false,
      groups,
      separator = "•",
      autoSubmit = false,
      onComplete,
      onFilled,
      value,
      defaultValue = "",
      onValueChange,
      status: statusProp,
      slotStatuses,
      expectedValue,
      error,
      success,
      label,
      action,
      hint,
      disabled = false,
      readOnly = false,
      loading = false,
      loadingMessage = "Verifying…",
      inputSize = "md",
      fullWidth = false,
      noShell = false,
      autoFocus = false,
      name,
      animated = true,
      motionConfig,
      className,
      containerClassName,
      shellClassName,
      slotClassName,
      separatorClassName,
      labelClassName,
      hintClassName,
      id,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref,
  ) => {
    const reactId = React.useId();
    const rootId = id ?? `venumity-otp-${reactId}`;
    const labelId = label ? `${rootId}-label` : undefined;
    const hintId = hint ? `${rootId}-hint` : undefined;
    const errorId = error ? `${rootId}-error` : undefined;
    const successId = success ? `${rootId}-success` : undefined;
    const loadingId = loading ? `${rootId}-loading` : undefined;
    const invalidId = `${rootId}-invalid`;

    const systemReducedMotion = useReducedMotion();
    const reduceMotion = !animated || Boolean(systemReducedMotion);
    const duration = motionConfig?.duration ?? 0.22;
    const stagger = motionConfig?.stagger ?? 0.035;
    const useBlur = motionConfig?.blur ?? true;

    const [internalValue, setInternalValue] = React.useState(defaultValue);
    const activeValue = value !== undefined ? value : internalValue;

    const [shake, setShake] = React.useState(false);
    const [invalidCharActive, setInvalidCharActive] = React.useState(false);
    const [recentlyTypedIndex, setRecentlyTypedIndex] = React.useState<
      number | null
    >(null);
    const completedRef = React.useRef<string | null>(null);
    const hasInteractedRef = React.useRef(false);
    const invalidCharTimeoutRef = React.useRef<number | null>(null);
    const typingPulseTimeoutRef = React.useRef<number | null>(null);
    const firstInputRef = React.useRef<HTMLInputElement | null>(null);

    const isFieldDisabled = disabled || loading;
    const resolvedStatus: InputOtpStatus = statusProp ?? "default";
    const displayStatus: InputOtpStatus = loading ? "default" : resolvedStatus;
    const showInvalidCharFeedback =
      invalidCharActive && displayStatus === "default" && !loading;
    const showHint =
      Boolean(hint) &&
      !loading &&
      !showInvalidCharFeedback &&
      displayStatus !== "success" &&
      displayStatus !== "error";

    React.useEffect(() => {
      return () => {
        if (invalidCharTimeoutRef.current !== null) {
          window.clearTimeout(invalidCharTimeoutRef.current);
        }
        if (typingPulseTimeoutRef.current !== null) {
          window.clearTimeout(typingPulseTimeoutRef.current);
        }
      };
    }, []);

    const pulseInvalidChar = React.useCallback(() => {
      setInvalidCharActive(true);
      if (invalidCharTimeoutRef.current !== null) {
        window.clearTimeout(invalidCharTimeoutRef.current);
      }
      invalidCharTimeoutRef.current = window.setTimeout(() => {
        setInvalidCharActive(false);
        invalidCharTimeoutRef.current = null;
      }, INVALID_CHAR_FEEDBACK_MS);
    }, []);

    const pulseTypedSlot = React.useCallback(
      (index: number) => {
        if (reduceMotion || index < 0) return;
        setRecentlyTypedIndex(index);
        if (typingPulseTimeoutRef.current !== null) {
          window.clearTimeout(typingPulseTimeoutRef.current);
        }
        typingPulseTimeoutRef.current = window.setTimeout(() => {
          setRecentlyTypedIndex(null);
          typingPulseTimeoutRef.current = null;
        }, 220);
      },
      [reduceMotion],
    );

    const shakeKey = loading ? "loading" : resolvedStatus;
    const [prevShakeKey, setPrevShakeKey] = React.useState(shakeKey);
    if (shakeKey !== prevShakeKey) {
      setPrevShakeKey(shakeKey);
      if (!loading && resolvedStatus === "error") setShake(true);
    }

    React.useEffect(() => {
      if (!shake) return;
      const timer = window.setTimeout(() => setShake(false), 320);
      return () => window.clearTimeout(timer);
    }, [shake]);

    const describedBy =
      [
        ariaDescribedBy,
        loading
          ? loadingId
          : displayStatus === "error" && error
            ? errorId
            : displayStatus === "success" && success
              ? successId
              : showInvalidCharFeedback
                ? invalidId
                : showHint
                  ? hintId
                  : undefined,
      ]
        .filter(Boolean)
        .join(" ") || undefined;

    const groupSizes = React.useMemo(
      () => resolveGroups(length, groups),
      [groups, length],
    );
    const groupRanges = React.useMemo(
      () => buildGroupRanges(groupSizes),
      [groupSizes],
    );

    const validationType = mode === "numeric" ? "numeric" : "alphanumeric";
    const normalizeValue =
      mode === "alphanumeric"
        ? (next: string) => next.toUpperCase()
        : undefined;

    const assignFirstRef = React.useCallback(
      (node: HTMLInputElement | null) => {
        firstInputRef.current = node;
        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref],
    );

    const handleValueChange = React.useCallback(
      (next: string) => {
        const prevLen = activeValue.length;
        hasInteractedRef.current = true;
        if (value === undefined) {
          setInternalValue(next);
        }
        if (next.length > prevLen) {
          pulseTypedSlot(next.length - 1);
        }
        if (next.length !== length) {
          completedRef.current = null;
        }
        onValueChange?.(next);
      },
      [activeValue.length, length, onValueChange, pulseTypedSlot, value],
    );

    const handleValueComplete = React.useCallback(
      (next: string) => {
        if (!hasInteractedRef.current) return;
        if (completedRef.current === next) return;
        completedRef.current = next;
        onFilled?.(next);
        if (autoSubmit) {
          onComplete?.(next);
        }
      },
      [autoSubmit, onComplete, onFilled],
    );

    const handleValueInvalid = React.useCallback(() => {
      hasInteractedRef.current = true;
      pulseInvalidChar();
    }, [pulseInvalidChar]);

    const getSlotValidation = (
      index: number,
      char: string | undefined,
      filled: boolean,
    ): InputOtpSlotState => {
      if (slotStatuses && slotStatuses[index]) {
        return slotStatuses[index];
      }
      if (expectedValue && filled && char) {
        const targetChar =
          mode === "alphanumeric"
            ? expectedValue[index]?.toUpperCase()
            : expectedValue[index];
        const actualChar = mode === "alphanumeric" ? char.toUpperCase() : char;
        if (targetChar !== undefined) {
          return actualChar === targetChar ? "valid" : "invalid";
        }
      }
      return "default";
    };

    const slots = groupRanges.flatMap(([start, end], groupIndex) => {
      const groupSlots = Array.from({ length: end - start }, (_, offset) => {
        const index = start + offset;
        const charAtSlot = activeValue[index];
        const isFilled = Boolean(charAtSlot);
        const slotState = getSlotValidation(index, charAtSlot, isFilled);
        const isJustTyped = recentlyTypedIndex === index;

        return (
          <OtpSlotItem
            key={index}
            index={index}
            length={length}
            inputSize={inputSize}
            slotState={slotState}
            displayStatus={displayStatus}
            isFilled={isFilled}
            isJustTyped={isJustTyped}
            isFieldDisabled={isFieldDisabled}
            readOnly={readOnly}
            autoFocus={autoFocus}
            noShell={noShell}
            shellClassName={shellClassName}
            slotClassName={slotClassName}
            reduceMotion={reduceMotion}
            loading={loading}
            stagger={stagger}
            useBlur={useBlur}
            assignFirstRef={assignFirstRef}
          />
        );
      });

      if (groupIndex === 0) return groupSlots;

      return [
        <OTPField.Separator
          key={`separator-${groupIndex}`}
          orientation="vertical"
          className={cn(
            "select-none px-0.5 font-medium text-muted-foreground",
            SEPARATOR_SIZES[inputSize],
            separatorClassName,
          )}
        >
          {separator}
        </OTPField.Separator>,
        ...groupSlots,
      ];
    });

    const activeMessageKey = loading
      ? "loading"
      : displayStatus === "error" && error
        ? "error"
        : displayStatus === "success" && success
          ? "success"
          : showInvalidCharFeedback
            ? "invalid"
            : showHint
              ? "hint"
              : null;

    const activeMessageContent = loading
      ? loadingMessage
      : displayStatus === "error" && error
        ? error
        : displayStatus === "success" && success
          ? success
          : showInvalidCharFeedback
            ? invalidCharMessage(mode)
            : showHint
              ? hint
              : null;

    const activeMessageId =
      activeMessageKey === "loading"
        ? loadingId
        : activeMessageKey === "error"
          ? errorId
          : activeMessageKey === "success"
            ? successId
            : activeMessageKey === "invalid"
              ? invalidId
              : hintId;

    return (
      <div
        data-slot="input-otp"
        className={cn(
          "flex flex-col gap-2",
          fullWidth ? "w-full" : "w-fit",
          containerClassName,
        )}
      >
        <OtpHeader
          id={rootId}
          labelId={labelId}
          label={label}
          action={action}
          disabled={disabled}
          labelClassName={labelClassName}
        />

        <OTPField.Root
          id={rootId}
          length={length}
          name={name}
          value={value}
          defaultValue={defaultValue}
          onValueChange={handleValueChange}
          onValueComplete={handleValueComplete}
          onValueInvalid={handleValueInvalid}
          autoSubmit={autoSubmit}
          mask={masked}
          validationType={validationType}
          normalizeValue={normalizeValue}
          disabled={isFieldDisabled}
          readOnly={readOnly}
          autoComplete="one-time-code"
          inputMode={mode === "numeric" ? "numeric" : "text"}
          aria-labelledby={label ? labelId : undefined}
          aria-describedby={describedBy}
          aria-busy={loading || undefined}
          aria-invalid={
            ariaInvalid ?? (displayStatus === "error" ? true : undefined)
          }
          data-status={displayStatus}
          data-loading={loading ? "" : undefined}
          className={cn("relative", fullWidth ? "w-full" : "w-fit", className)}
          {...props}
        >
          <motion.div
            data-slot="input-otp-track"
            animate={
              reduceMotion
                ? { x: 0 }
                : shake
                  ? { x: [0, -5, 5, -3, 3, 0] }
                  : { x: 0 }
            }
            transition={
              shake
                ? { duration: 0.3, ease: VENUMITY_EASE }
                : { duration, ease: VENUMITY_EASE }
            }
            className="flex flex-wrap items-center gap-2"
          >
            {slots}
            <span className="ml-1 inline-flex size-5 shrink-0 items-center justify-center">
              <OtpErrorBadge
                active={displayStatus === "error"}
                reduceMotion={reduceMotion}
                duration={duration}
              />
              <OtpSuccessBadge
                active={displayStatus === "success"}
                reduceMotion={reduceMotion}
                duration={duration}
              />
            </span>
          </motion.div>
        </OTPField.Root>

        <OtpFeedbackMessage
          activeMessageKey={activeMessageKey}
          activeMessageContent={activeMessageContent}
          messageId={activeMessageId}
          reduceMotion={reduceMotion}
          duration={duration}
          useBlur={useBlur}
          hintClassName={hintClassName}
        />
      </div>
    );
  },
);

InputOtp.displayName = "InputOtp";

/* ─── <InputOtpCard> — verification card wrapper ──────────── */

export interface InputOtpCardProps extends Omit<
  InputOtpProps,
  "label" | "title"
> {
  title: React.ReactNode;
  description?: React.ReactNode;
  badge?: React.ReactNode;
  footer?: React.ReactNode;
}

export function InputOtpCard({
  title,
  description,
  badge,
  footer,
  className,
  children,
  ...otpProps
}: InputOtpCardProps) {
  const systemReducedMotion = useReducedMotion();
  const reduceMotion = Boolean(systemReducedMotion);

  return (
    <motion.div
      data-slot="input-otp-card"
      initial={reduceMotion ? false : { opacity: 0, y: 6, filter: "blur(3px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.24, ease: VENUMITY_EASE }}
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-md/10",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold tracking-tight text-foreground">
            {title}
          </h3>
          {description ? (
            <p className="text-xs leading-5 text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {badge ? (
          <span className="shrink-0 rounded-md border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">
            {badge}
          </span>
        ) : null}
      </div>

      {children ?? <InputOtp {...otpProps} />}

      {footer ? (
        <div className="border-t border-border pt-3 text-xs text-muted-foreground">
          {footer}
        </div>
      ) : null}
    </motion.div>
  );
}

/* ─── <InputOtpGroup> — staggered multi-step container ────── */

export interface InputOtpGroupProps extends React.HTMLAttributes<HTMLFieldSetElement> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  divided?: boolean;
  animated?: boolean;
  motionConfig?: InputOtpMotionConfig;
}

export function InputOtpGroup({
  label,
  description,
  children,
  divided = true,
  animated = true,
  motionConfig,
  className,
  ...props
}: InputOtpGroupProps) {
  const systemReducedMotion = useReducedMotion();
  const reduceMotion = !animated || Boolean(systemReducedMotion);
  const duration = motionConfig?.duration ?? 0.24;
  const stagger = motionConfig?.stagger ?? 0.05;
  const useBlur = motionConfig?.blur ?? true;

  const items = React.Children.toArray(children);

  return (
    <fieldset className={cn("space-y-3", className)} {...props}>
      {label || description ? (
        <div className="space-y-1">
          {label ? (
            <legend className="text-sm font-semibold tracking-tight text-foreground">
              {label}
            </legend>
          ) : null}
          {description ? (
            <p className="text-xs leading-5 text-muted-foreground">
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
            data-slot="input-otp-group-item"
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

/* ─── <InputOtpResend> — cooldown resend button ───────────── */

export interface InputOtpResendProps {
  onResend: () => void | Promise<void>;
  cooldownSeconds?: number;
  label?: React.ReactNode;
  cooldownLabel?: (secondsLeft: number) => React.ReactNode;
  disabled?: boolean;
  className?: string;
}

export function InputOtpResend({
  onResend,
  cooldownSeconds = 30,
  label = "Resend code",
  cooldownLabel = (secondsLeft) => `Resend in ${secondsLeft}s`,
  disabled = false,
  className,
}: InputOtpResendProps) {
  const [secondsLeft, setSecondsLeft] = React.useState(0);
  const [sending, setSending] = React.useState(false);

  React.useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const handleClick = async () => {
    if (secondsLeft > 0 || sending || disabled) return;
    setSending(true);
    try {
      await onResend();
      setSecondsLeft(cooldownSeconds);
    } finally {
      setSending(false);
    }
  };

  const isCoolingDown = secondsLeft > 0;

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      disabled={disabled || sending || isCoolingDown}
      whileTap={
        disabled || sending || isCoolingDown ? undefined : { scale: 0.96 }
      }
      transition={SLOT_CHAR_SPRING}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-foreground transition-colors",
        "hover:bg-secondary/80 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      {sending
        ? "Sending…"
        : isCoolingDown
          ? cooldownLabel(secondsLeft)
          : label}
    </motion.button>
  );
}

/* ─── <InputOtpTimer> — live countdown + progress bar ─────── */

export interface InputOtpTimerProps {
  seconds: number;
  resetKey?: string | number;
  onExpire?: () => void;
  label?: React.ReactNode;
  expiredLabel?: React.ReactNode;
  showBar?: boolean;
  className?: string;
}

export function InputOtpTimer({
  seconds,
  resetKey,
  onExpire,
  label = "Expires in",
  expiredLabel = "Code expired",
  showBar = true,
  className,
}: InputOtpTimerProps) {
  const [remaining, setRemaining] = React.useState(seconds);
  const expiredRef = React.useRef(false);

  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      setRemaining(seconds);
      expiredRef.current = false;
    }, 300); // adjust delay as needed
    return () => clearTimeout(timeoutId);
  }, [seconds, resetKey]);

  React.useEffect(() => {
    if (remaining <= 0) {
      if (!expiredRef.current) {
        expiredRef.current = true;
        onExpire?.();
      }
      return;
    }
    const timer = window.setInterval(() => {
      setRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [remaining, onExpire]);

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const formatted = `${mins}:${secs.toString().padStart(2, "0")}`;
  const pct =
    seconds > 0 ? Math.max(0, Math.min(100, (remaining / seconds) * 100)) : 0;
  const isUrgent = remaining > 0 && remaining <= 15;
  const isExpired = remaining === 0;

  return (
    <div data-slot="input-otp-timer" className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">
          {isExpired ? expiredLabel : label}
        </span>
        <span
          className={cn(
            "font-medium tabular-nums",
            isExpired
              ? "text-destructive"
              : isUrgent
                ? "text-amber-600 dark:text-amber-400"
                : "text-foreground",
          )}
        >
          {formatted}
        </span>
      </div>
      {showBar ? (
        <div className="h-1 w-full overflow-hidden rounded-full bg-secondary">
          <motion.div
            initial={false}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.35, ease: VENUMITY_EASE }}
            className={cn(
              "h-full rounded-full transition-colors",
              isExpired
                ? "bg-destructive"
                : isUrgent
                  ? "bg-amber-500"
                  : "bg-foreground/75",
            )}
          />
        </div>
      ) : null}
    </div>
  );
}
