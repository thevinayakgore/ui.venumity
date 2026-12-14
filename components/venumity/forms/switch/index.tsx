"use client";

import * as React from "react";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type SwitchSize = "sm" | "md" | "lg";
export type SwitchVariant = "minimal" | "elevated" | "segmented" | "power";
export type SwitchShape = "pill" | "square" | "wide" | "roll";

export type SwitchChangeHandler = (
  checked: boolean,
  eventDetails?: unknown,
) => void;

export interface SwitchMotionConfig {
  duration?: number;
  stagger?: number;
  blur?: boolean;
}

export interface SwitchProps extends Omit<
  React.ComponentPropsWithoutRef<typeof BaseSwitch.Root>,
  "className" | "onCheckedChange" | "render"
> {
  onCheckedChange?: SwitchChangeHandler;
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: React.ReactNode;
  switchSize?: SwitchSize;
  variant?: SwitchVariant;
  shape?: SwitchShape;
  noShell?: boolean;
  labelPosition?: "left" | "right";
  animated?: boolean;
  motionConfig?: SwitchMotionConfig;
  className?: string;
  containerClassName?: string;
  controlClassName?: string;
  shellClassName?: string;
  labelClassName?: string;
  descriptionClassName?: string;
}

export interface SwitchGroupProps extends React.HTMLAttributes<HTMLFieldSetElement> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: React.ReactNode;
  children: React.ReactNode;
  divided?: boolean;
  animated?: boolean;
  motionConfig?: SwitchMotionConfig;
}

export interface SwitchCardProps extends SwitchProps {
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  trailingOn?: React.ReactNode;
  trailingOff?: React.ReactNode;
}

export interface SwitchSettingsGroupProps {
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  animated?: boolean;
  motionConfig?: SwitchMotionConfig;
}

const VENUMITY_EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];

const THUMB_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
  mass: 0.85,
};

const MICRO_TAP_SPRING = {
  type: "spring" as const,
  stiffness: 560,
  damping: 28,
  mass: 0.65,
};

const trackSizes: Record<
  SwitchShape,
  Record<SwitchSize, { track: string; knob: string; travel: number }>
> = {
  pill: {
    sm: { track: "h-5 w-9", knob: "size-4", travel: 16 },
    md: { track: "h-6 w-11", knob: "size-5", travel: 20 },
    lg: { track: "h-7 w-[3.25rem]", knob: "size-6", travel: 24 },
  },
  square: {
    sm: { track: "h-5 w-9", knob: "size-4", travel: 16 },
    md: { track: "h-6 w-11", knob: "size-5", travel: 20 },
    lg: { track: "h-7 w-[3.25rem]", knob: "size-6", travel: 24 },
  },
  wide: {
    sm: { track: "h-5 w-11", knob: "h-4 w-6", travel: 16 },
    md: { track: "h-6 w-14", knob: "h-5 w-8", travel: 18 },
    lg: { track: "h-7 w-16", knob: "h-6 w-9", travel: 24 },
  },
  roll: {
    sm: { track: "h-5 w-10", knob: "size-4", travel: 20 },
    md: { track: "h-6 w-12", knob: "size-5", travel: 24 },
    lg: { track: "h-7 w-14", knob: "size-6", travel: 28 },
  },
};

const shapeRadius: Record<
  SwitchShape,
  { shell: string; track: string; knob: string; inner: string }
> = {
  pill: {
    shell: "rounded-full",
    track: "rounded-full",
    knob: "rounded-full",
    inner: "rounded-full",
  },
  square: {
    shell: "rounded-lg",
    track: "rounded-md",
    knob: "rounded-[6px]",
    inner: "rounded-[5px]",
  },
  wide: {
    shell: "rounded-full",
    track: "rounded-full",
    knob: "rounded-full",
    inner: "rounded-full",
  },
  roll: {
    shell: "rounded-full",
    track: "rounded-full",
    knob: "rounded-full",
    inner: "rounded-full",
  },
};

const segmentedSizes: Record<SwitchSize, string> = {
  sm: "h-7 w-[4.5rem] text-[10px]",
  md: "h-8 w-[5.25rem] text-[11px]",
  lg: "h-9 w-24 text-xs",
};

const iconSizes: Record<SwitchSize, string> = {
  sm: "size-7",
  md: "size-8",
  lg: "size-9",
};

const labelSizes: Record<SwitchSize, string> = {
  sm: "text-[13px]",
  md: "text-sm",
  lg: "text-[15px]",
};

const rowGap: Record<SwitchSize, string> = {
  sm: "gap-3",
  md: "gap-3.5",
  lg: "gap-4",
};

const controlOffset: Record<SwitchSize, string> = {
  sm: "mt-px",
  md: "mt-0.5",
  lg: "mt-0.5",
};

const focusRing = cn(
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  "focus-visible:ring-offset-2 focus-visible:ring-offset-background",
);

const smTouchTarget =
  "before:absolute before:inset-1/2 before:-translate-x-1/2 before:-translate-y-1/2 before:h-11 before:w-11 before:content-['']";

function SwitchCheckIcon({
  className,
  slot,
}: {
  className?: string;
  slot?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      data-slot={slot}
      className={cn("size-3.5", className)}
    >
      <path
        d="M3.5 8.2 6.4 11.1 12.6 4.9"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SwitchPowerIcon({
  checked,
  error,
  reduceMotion,
  duration,
}: {
  checked: boolean;
  error?: React.ReactNode;
  reduceMotion: boolean;
  duration: number;
}) {
  return (
    <span className="relative flex size-3.5 items-center justify-center">
      <AnimatePresence mode="wait" initial={false}>
        {checked ? (
          <motion.span
            key="power-on"
            data-slot="switch-power-icon"
            data-active="true"
            aria-hidden="true"
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.72, filter: "blur(2px)" }
            }
            animate={{ opacity: 1, scale: 1.04, filter: "blur(0px)" }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.72, filter: "blur(2px)" }
            }
            transition={{ duration, ease: VENUMITY_EASE }}
            className="inline-flex items-center justify-center"
          >
            <SwitchCheckIcon
              slot="switch-power-check"
              className={
                error ? "text-destructive-foreground" : "text-background"
              }
            />
          </motion.span>
        ) : (
          <motion.span
            key="power-off"
            data-slot="switch-power-icon"
            data-active="false"
            aria-hidden="true"
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.72, filter: "blur(2px)" }
            }
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.72, filter: "blur(2px)" }
            }
            transition={{ duration, ease: VENUMITY_EASE }}
            className="inline-flex items-center justify-center"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              className="size-3.5 text-muted-foreground"
            >
              <path
                d="M8 3.25v3.5"
                stroke="currentColor"
                strokeWidth="1.65"
                strokeLinecap="round"
              />
              <path
                d="M5.35 5.35a3.65 3.65 0 1 0 5.3 0"
                stroke="currentColor"
                strokeWidth="1.65"
                strokeLinecap="round"
              />
            </svg>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

function wrapSwitchShell({
  node,
  shape,
  noShell,
  shellClassName,
  reduceMotion,
  disabled,
}: {
  node: React.ReactNode;
  shape: SwitchShape;
  noShell?: boolean;
  shellClassName?: string;
  reduceMotion: boolean;
  disabled?: boolean;
}) {
  const wrappedSwitch = React.isValidElement<{ className?: string }>(node)
    ? React.cloneElement(node, {
        className: cn("shadow-md/10", node.props.className),
      })
    : node;

  if (noShell) return wrappedSwitch;

  const radiusClass = shapeRadius[shape].shell;

  return (
    <motion.div
      data-slot="switch-shell"
      whileHover={reduceMotion || disabled ? undefined : { scale: 1.015 }}
      whileTap={reduceMotion || disabled ? undefined : { scale: 0.96 }}
      transition={reduceMotion ? { duration: 0.06 } : MICRO_TAP_SPRING}
      className={cn(
        "inline-flex w-fit items-center justify-center border border-foreground/15 p-px",
        radiusClass,
        shellClassName,
      )}
    >
      {wrappedSwitch}
    </motion.div>
  );
}

type SwitchControlRenderProps = {
  checked: boolean;
  disabled?: boolean;
  error?: React.ReactNode;
  switchSize: SwitchSize;
  variant: SwitchVariant;
  shape: SwitchShape;
  reduceMotion: boolean;
  duration: number;
  useBlur: boolean;
  className?: string;
};

function buildSwitchControl({
  checked,
  disabled,
  error,
  switchSize,
  variant,
  shape,
  reduceMotion,
  duration,
  useBlur,
  className,
}: SwitchControlRenderProps) {
  const transition = reduceMotion
    ? { duration: 0.06 }
    : { duration, ease: VENUMITY_EASE };
  const spring = reduceMotion ? { duration: 0.06 } : THUMB_SPRING;
  const tapSpring = reduceMotion ? { duration: 0.06 } : MICRO_TAP_SPRING;
  const metrics = trackSizes[shape][switchSize];
  const radius = shapeRadius[shape];

  const trackColors =
    error && checked
      ? {
          backgroundColor: "var(--destructive)",
          borderColor:
            "color-mix(in oklab, var(--destructive) 55%, transparent)",
        }
      : checked
        ? {
            backgroundColor: "var(--foreground)",
            borderColor:
              "color-mix(in oklab, var(--foreground) 35%, transparent)",
          }
        : {
            backgroundColor: "var(--secondary)",
            borderColor: "var(--border)",
          };

  if (variant === "segmented") {
    const shellColors =
      error && checked
        ? {
            backgroundColor:
              "color-mix(in oklab, var(--destructive) 12%, transparent)",
            borderColor:
              "color-mix(in oklab, var(--destructive) 45%, transparent)",
          }
        : checked
          ? {
              backgroundColor: "var(--secondary)",
              borderColor:
                "color-mix(in oklab, var(--foreground) 25%, transparent)",
            }
          : {
              backgroundColor: "var(--secondary)",
              borderColor: "var(--border)",
            };

    return {
      className: cn(
        "relative grid shrink-0 grid-cols-2 items-center overflow-hidden p-0.5 select-none",
        radius.track,
        focusRing,
        disabled && "cursor-not-allowed opacity-45",
        segmentedSizes[switchSize],
        className,
      ),
      children: (
        <>
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={shellColors}
            transition={transition}
            className={cn(
              "pointer-events-none absolute inset-0 border",
              radius.track,
            )}
          />
          <motion.span
            data-slot="switch-segment-indicator"
            aria-hidden="true"
            initial={false}
            animate={{
              x: checked ? "100%" : "0%",
              scale: reduceMotion ? 1 : checked ? 1.04 : 1,
              filter: reduceMotion || !useBlur ? "blur(0px)" : "blur(0.4px)",
            }}
            whileTap={
              reduceMotion || disabled
                ? undefined
                : {
                    scale: 0.9,
                    filter: useBlur ? "blur(1.5px)" : "blur(0px)",
                  }
            }
            transition={spring}
            className={cn(
              "pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)]",
              radius.knob,
              checked && error
                ? "bg-destructive shadow-2xs"
                : "border border-border/60 bg-background shadow-xs",
            )}
          />
          <motion.span
            data-slot="switch-segment-label"
            animate={{
              scale: reduceMotion ? 1 : checked ? 0.96 : 1.02,
            }}
            transition={tapSpring}
            className={cn(
              "relative z-5 text-center font-medium tracking-tight transition-colors duration-150",
              checked ? "text-muted-foreground" : "text-foreground",
            )}
          >
            Off
          </motion.span>
          <motion.span
            data-slot="switch-segment-label"
            animate={{
              scale: reduceMotion ? 1 : checked ? 1.02 : 0.96,
            }}
            transition={tapSpring}
            className={cn(
              "relative z-5 text-center font-medium tracking-tight transition-colors duration-150",
              checked
                ? error
                  ? "text-destructive-foreground"
                  : "text-foreground"
                : "text-muted-foreground",
            )}
          >
            On
          </motion.span>
        </>
      ),
    };
  }

  if (variant === "power") {
    return {
      className: cn(
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center select-none",
        radius.track,
        focusRing,
        iconSizes[switchSize],
        disabled && "cursor-not-allowed opacity-45",
        switchSize === "sm" && smTouchTarget,
        className,
      ),
      children: (
        <>
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{
              ...trackColors,
              scale: reduceMotion ? 1 : checked ? 1.03 : 1,
            }}
            whileTap={reduceMotion || disabled ? undefined : { scale: 0.9 }}
            transition={tapSpring}
            className={cn(
              "pointer-events-none absolute inset-0 border",
              radius.track,
            )}
          />
          <span className="relative z-10">
            <SwitchPowerIcon
              checked={checked}
              error={error}
              reduceMotion={reduceMotion}
              duration={duration}
            />
          </span>
        </>
      ),
    };
  }

  const elevatedKnob = variant === "elevated";

  return {
    className: cn(
      "relative inline-flex shrink-0 cursor-pointer items-center p-0.5 select-none",
      radius.track,
      focusRing,
      metrics.track,
      disabled && "cursor-not-allowed opacity-45",
      switchSize === "sm" && smTouchTarget,
      className,
    ),
    children: (
      <>
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={trackColors}
          transition={transition}
          className={cn(
            "pointer-events-none absolute inset-0 border",
            radius.track,
          )}
        />
        <BaseSwitch.Thumb
          data-slot="switch-knob"
          data-size={switchSize}
          aria-hidden="true"
          className="pointer-events-none relative z-10 flex items-center"
        >
          <motion.span
            initial={false}
            animate={{
              x: checked ? metrics.travel : 0,
              scale: reduceMotion ? 1 : checked ? 1.06 : 0.98,
              scaleX: reduceMotion
                ? 1
                : shape === "wide" && checked
                  ? 1.1
                  : checked
                    ? 1.06
                    : 0.98,
              filter: reduceMotion || !useBlur ? "blur(0px)" : "blur(0.4px)",
              rotate: reduceMotion ? 0 : shape === "roll" && checked ? 360 : 0,
            }}
            whileTap={
              reduceMotion || disabled
                ? undefined
                : {
                    scale: 0.86,
                    scaleX: shape === "wide" ? 1.16 : 0.88,
                    filter: useBlur ? "blur(1.5px)" : "blur(0px)",
                  }
            }
            transition={spring}
            className={cn(
              "relative flex items-center justify-center border border-border/60 shadow-xs",
              radius.knob,
              metrics.knob,
              elevatedKnob && "shadow-sm",
              shape === "roll"
                ? "bg-[conic-gradient(from_140deg_at_50%_50%,var(--foreground)_0deg,var(--muted-foreground)_150deg,var(--background)_260deg,var(--foreground)_360deg)]"
                : "bg-background",
            )}
          >
            {shape === "roll" ? (
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-background ring-1 ring-foreground/40"
              />
            ) : null}
          </motion.span>
        </BaseSwitch.Thumb>
      </>
    ),
  };
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      id,
      className,
      containerClassName,
      controlClassName,
      shellClassName,
      labelClassName,
      descriptionClassName,
      label,
      description,
      error,
      switchSize = "md",
      variant = "minimal",
      shape = "pill",
      noShell = false,
      labelPosition = "right",
      animated = true,
      motionConfig,
      checked,
      defaultChecked = false,
      disabled,
      onCheckedChange,
      inputRef,
      "aria-describedby": ariaDescribedBy,
      ...props
    },
    ref,
  ) => {
    const reactId = React.useId();
    const switchId = id ?? `venumity-switch-${reactId}`;
    const descriptionId = description ? `${switchId}-description` : undefined;
    const errorId = error ? `${switchId}-error` : undefined;
    const isControlled = checked !== undefined;
    const [uncontrolledChecked, setUncontrolledChecked] =
      React.useState(defaultChecked);
    const isChecked = isControlled ? checked : uncontrolledChecked;

    const systemReducedMotion = useReducedMotion();
    const reduceMotion = !animated || Boolean(systemReducedMotion);
    const duration = motionConfig?.duration ?? 0.22;
    const useBlur = motionConfig?.blur ?? true;

    const describedBy =
      [ariaDescribedBy, errorId, descriptionId].filter(Boolean).join(" ") ||
      undefined;
    const hasCopy = Boolean(label || description || error);
    const alignStart = Boolean(description || error);

    const handleCheckedChange = React.useCallback(
      (next: boolean, eventDetails: unknown) => {
        if (!isControlled) setUncontrolledChecked(next);
        onCheckedChange?.(next, eventDetails);
      },
      [isControlled, onCheckedChange],
    );

    const rendered = buildSwitchControl({
      checked: isChecked,
      disabled,
      error,
      switchSize,
      variant,
      shape,
      reduceMotion,
      duration,
      useBlur,
      className: controlClassName,
    });

    const control = wrapSwitchShell({
      node: (
        <BaseSwitch.Root
          ref={ref}
          id={switchId}
          checked={isChecked}
          disabled={disabled}
          onCheckedChange={handleCheckedChange}
          inputRef={inputRef}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          data-slot="switch-control"
          data-variant={variant}
          data-shape={shape}
          className={rendered.className}
          {...props}
        >
          {rendered.children}
        </BaseSwitch.Root>
      ),
      shape,
      noShell,
      shellClassName,
      reduceMotion,
      disabled,
    });

    const copy = hasCopy ? (
      <span className="min-w-0 flex-1 w-fit">
        {label ? (
          typeof label === "string" || typeof label === "number" ? (
            <span
              className={cn(
                "block font-medium leading-snug tracking-tight text-foreground",
                labelSizes[switchSize],
                disabled && "text-muted-foreground",
                labelClassName,
              )}
            >
              {label}
            </span>
          ) : (
            label
          )
        ) : null}
        {description ? (
          <span
            id={descriptionId}
            className={cn(
              "mt-1 block text-xs leading-5 text-muted-foreground",
              descriptionClassName,
            )}
          >
            {description}
          </span>
        ) : null}
        <AnimatePresence initial={false}>
          {error ? (
            <motion.span
              key="switch-error"
              id={errorId}
              role="alert"
              initial={
                reduceMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      y: -3,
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
              className="mt-1 block text-xs leading-5 text-destructive"
            >
              {error}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </span>
    ) : null;

    return (
      <label
        data-slot="switch"
        htmlFor={switchId}
        className={cn(
          "group/switch relative flex cursor-pointer select-none w-fit",
          alignStart ? "items-start" : "items-center",
          rowGap[switchSize],
          disabled && "cursor-not-allowed",
          labelPosition === "left" && "justify-between",
          containerClassName,
          className,
        )}
      >
        {labelPosition === "left" ? (
          <>
            {copy}
            <span
              className={cn(
                "shrink-0",
                alignStart && controlOffset[switchSize],
              )}
            >
              {control}
            </span>
          </>
        ) : (
          <>
            <span
              className={cn(
                "shrink-0",
                alignStart && controlOffset[switchSize],
              )}
            >
              {control}
            </span>
            {copy}
          </>
        )}
      </label>
    );
  },
);

Switch.displayName = "Switch";

export function SwitchGroup({
  label,
  description,
  error,
  children,
  divided = true,
  animated = true,
  motionConfig,
  className,
  ...props
}: SwitchGroupProps) {
  const reactId = React.useId();
  const descriptionId = description
    ? `venumity-switch-group-${reactId}-description`
    : undefined;
  const errorId = error ? `venumity-switch-group-${reactId}-error` : undefined;

  const systemReducedMotion = useReducedMotion();
  const reduceMotion = !animated || Boolean(systemReducedMotion);
  const duration = motionConfig?.duration ?? 0.22;
  const stagger = motionConfig?.stagger ?? 0.04;
  const useBlur = motionConfig?.blur ?? true;

  const items = React.Children.toArray(children);

  return (
    <fieldset
      aria-describedby={
        [descriptionId, errorId].filter(Boolean).join(" ") || undefined
      }
      className={cn("space-y-3", className)}
      {...props}
    >
      {label || description ? (
        <div className="space-y-1">
          {label ? (
            <legend className="text-sm font-semibold tracking-tight text-foreground">
              {label}
            </legend>
          ) : null}
          {description ? (
            <p
              id={descriptionId}
              className="text-xs leading-5 text-muted-foreground"
            >
              {description}
            </p>
          ) : null}
        </div>
      ) : null}
      <div
        className={cn(
          divided &&
            "relative isolate overflow-hidden rounded-xl border border-border bg-card",
          divided &&
            "*:data-[slot=switch-item]:border-b *:data-[slot=switch-item]:border-border [&>[data-slot=switch-item]>label]:px-4 [&>[data-slot=switch-item]>label]:py-3.5 [&>[data-slot=switch-item]:last-child]:border-b-0",
          !divided && "space-y-1",
        )}
      >
        {items.map((child, idx) => (
          <motion.div
            key={(child as React.ReactElement)?.key ?? idx}
            data-slot="switch-item"
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: 4,
                    filter: useBlur ? "blur(3px)" : "blur(0px)",
                  }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              duration,
              delay: reduceMotion ? 0 : idx * stagger,
              ease: VENUMITY_EASE,
            }}
          >
            {child}
          </motion.div>
        ))}
      </div>
      {error ? (
        <p id={errorId} className="text-xs leading-5 text-destructive">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

export function SwitchSettingsGroup({
  title,
  description,
  children,
  animated = true,
  motionConfig,
  className,
}: SwitchSettingsGroupProps) {
  const systemReducedMotion = useReducedMotion();
  const reduceMotion = !animated || Boolean(systemReducedMotion);
  const duration = motionConfig?.duration ?? 0.22;
  const stagger = motionConfig?.stagger ?? 0.04;
  const useBlur = motionConfig?.blur ?? true;

  const items = React.Children.toArray(children);

  return (
    <section className={cn("flex min-h-0 min-w-0 flex-col gap-2.5", className)}>
      <header className="min-h-11 px-0.5">
        <h3 className="text-[13px] font-semibold leading-5 tracking-tight text-foreground">
          {title}
        </h3>
        {description ? (
          <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-muted-foreground">
            {description}
          </p>
        ) : (
          <p
            className="mt-0.5 text-xs leading-5 text-transparent"
            aria-hidden="true"
          >
            &nbsp;
          </p>
        )}
      </header>
      <div
        className={cn(
          "relative isolate overflow-hidden rounded-xl border border-border bg-card",
          "**:data-[slot=switch-item]:border-b *:data-[slot=switch-item]:border-border",
          "[&_[data-slot=switch-item]:last-child]:border-b-0",
        )}
      >
        {items.map((child, idx) => (
          <motion.div
            key={(child as React.ReactElement)?.key ?? idx}
            data-slot="switch-item"
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: 4,
                    filter: useBlur ? "blur(3px)" : "blur(0px)",
                  }
            }
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              duration,
              delay: reduceMotion ? 0 : idx * stagger,
              ease: VENUMITY_EASE,
            }}
          >
            {child}
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function SwitchCard({
  leading,
  trailing,
  trailingOn,
  trailingOff,
  label,
  description,
  error,
  className,
  switchSize = "md",
  variant = "minimal",
  shape = "pill",
  noShell = false,
  shellClassName,
  disabled,
  animated = true,
  motionConfig,
  checked,
  defaultChecked = false,
  onCheckedChange,
  id,
  inputRef,
  ...props
}: SwitchCardProps) {
  const reactId = React.useId();
  const switchId = id ?? `venumity-switch-card-${reactId}`;
  const descriptionId = description ? `${switchId}-description` : undefined;
  const errorId = error ? `${switchId}-error` : undefined;
  const isControlled = checked !== undefined;
  const [uncontrolledChecked, setUncontrolledChecked] =
    React.useState(defaultChecked);
  const isChecked = isControlled ? checked : uncontrolledChecked;

  const systemReducedMotion = useReducedMotion();
  const reduceMotion = !animated || Boolean(systemReducedMotion);
  const duration = motionConfig?.duration ?? 0.2;
  const useBlur = motionConfig?.blur ?? true;

  const trailingLabel =
    trailingOn !== undefined || trailingOff !== undefined
      ? isChecked
        ? trailingOn
        : trailingOff
      : trailing;
  const describedBy =
    [errorId, descriptionId].filter(Boolean).join(" ") || undefined;

  const handleCheckedChange = React.useCallback(
    (next: boolean, eventDetails: unknown) => {
      if (!isControlled) setUncontrolledChecked(next);
      onCheckedChange?.(next, eventDetails);
    },
    [isControlled, onCheckedChange],
  );

  const rendered = buildSwitchControl({
    checked: isChecked,
    disabled,
    error,
    switchSize,
    variant,
    shape,
    reduceMotion,
    duration,
    useBlur,
  });

  const control = wrapSwitchShell({
    node: (
      <BaseSwitch.Root
        id={switchId}
        checked={isChecked}
        disabled={disabled}
        onCheckedChange={handleCheckedChange}
        inputRef={inputRef}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        data-slot="switch-control"
        data-variant={variant}
        data-shape={shape}
        className={rendered.className}
        {...props}
      >
        {rendered.children}
      </BaseSwitch.Root>
    ),
    shape,
    noShell,
    shellClassName,
    reduceMotion,
    disabled,
  });

  return (
    <label
      data-slot="switch"
      htmlFor={switchId}
      className={cn(
        "group/switch flex min-h-16 w-full cursor-pointer items-center gap-3.5 px-4 py-3 select-none",
        "transition-colors duration-150",
        !disabled && "hover:bg-secondary/60",
        isChecked && "bg-secondary/40",
        disabled && "cursor-not-allowed opacity-45 hover:bg-transparent",
        className,
      )}
    >
      {leading ? (
        <motion.span
          initial={false}
          animate={{
            scale: reduceMotion ? 1 : isChecked ? 1.06 : 1,
            rotate: reduceMotion ? 0 : isChecked ? -3 : 0,
          }}
          whileTap={reduceMotion || disabled ? undefined : { scale: 0.92 }}
          transition={reduceMotion ? { duration: 0.06 } : MICRO_TAP_SPRING}
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-secondary/70 text-muted-foreground transition-colors duration-150",
            "[&_svg]:size-4.25",
            isChecked && "border-foreground/25 bg-foreground text-background",
            disabled && "opacity-80",
          )}
        >
          {leading}
        </motion.span>
      ) : null}

      <span className="min-w-0 flex-1">
        {label ? (
          <span
            className={cn(
              "block font-medium leading-snug tracking-tight text-foreground",
              labelSizes[switchSize],
              disabled && "text-muted-foreground",
            )}
          >
            {label}
          </span>
        ) : null}
        {description ? (
          <span
            id={descriptionId}
            className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted-foreground"
          >
            {description}
          </span>
        ) : null}
        <AnimatePresence initial={false}>
          {error ? (
            <motion.span
              key="card-error"
              id={errorId}
              role="alert"
              initial={
                reduceMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      y: -3,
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
              className="mt-1 block text-xs leading-5 text-destructive"
            >
              {error}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </span>

      <span className="flex shrink-0 items-center gap-2.5 pl-1">
        {trailingLabel !== undefined && trailingLabel !== null ? (
          <span className="inline-flex min-w-13 items-center justify-center rounded-md border border-border bg-secondary/70 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={String(trailingLabel)}
                data-slot="switch-card-trailing"
                initial={
                  reduceMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        y: 2,
                        filter: useBlur ? "blur(2.5px)" : "blur(0px)",
                      }
                }
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={
                  reduceMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        y: -2,
                        filter: useBlur ? "blur(2.5px)" : "blur(0px)",
                      }
                }
                transition={{ duration, ease: VENUMITY_EASE }}
                className={cn(isChecked && "text-foreground")}
              >
                {trailingLabel}
              </motion.span>
            </AnimatePresence>
          </span>
        ) : null}
        {control}
      </span>
    </label>
  );
}
