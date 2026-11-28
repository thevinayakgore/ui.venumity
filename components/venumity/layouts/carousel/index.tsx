"use client";

import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  motion,
  type PanInfo,
  AnimatePresence,
  useReducedMotion,
  useAnimationControls,
} from "motion/react";
import {
  ChevronUp,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
} from "lucide-react";

/* ─── Motion Tokens ─────────────────────────────────────────── */

const SPRING = {
  fast: { type: "spring", duration: 0.08, bounce: 0 },
  moderate: { type: "spring", duration: 0.16, bounce: 0 },
  slow: { type: "spring", duration: 0.24, bounce: 0 },
} as const;

/* ─── Types & Context ───────────────────────────────────────── */

export type CarouselOrientation = "horizontal" | "vertical";

type CarouselContextValue = {
  carouselId: string;
  orientation: CarouselOrientation;
  index: number;
  count: number;
  loop: boolean;
  direction: number;
  autoplay: boolean;
  autoplayInterval: number;
  draggable: boolean;
  select: (next: number) => void;
  next: () => void;
  prev: () => void;
  canPrev: boolean;
  canNext: boolean;
  registerCount: (n: number) => void;
  setIsDragging: (v: boolean) => void;
};

const CarouselContext = React.createContext<CarouselContextValue | null>(null);

const CarouselAutoplayPauseContext = React.createContext<boolean>(false);

export function useCarouselContext() {
  const ctx = React.useContext(CarouselContext);

  if (!ctx) {
    throw new Error(
      "Carousel compound components must be used within <Carousel>",
    );
  }

  return ctx;
}

function useCarouselAutoplayPaused() {
  return React.useContext(CarouselAutoplayPauseContext);
}

function handleTabRovingKeyDown(
  e: React.KeyboardEvent<HTMLButtonElement>,
  isVertical: boolean,
  onActivate: (index: number) => void,
) {
  const tabs = Array.from(
    e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
      '[data-slot="carousel-tab"]',
    ) ?? [],
  );

  const idx = tabs.indexOf(e.currentTarget);
  const nextKey = isVertical ? "ArrowDown" : "ArrowRight";
  const prevKey = isVertical ? "ArrowUp" : "ArrowLeft";

  if (e.key === nextKey) {
    e.preventDefault();
    const next = tabs[(idx + 1) % tabs.length];
    next?.focus();
    onActivate(tabs.indexOf(next));
  } else if (e.key === prevKey) {
    e.preventDefault();
    const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
    prev?.focus();
    onActivate(tabs.indexOf(prev));
  } else if (e.key === "Home") {
    e.preventDefault();
    tabs[0]?.focus();
    onActivate(0);
  } else if (e.key === "End") {
    e.preventDefault();
    tabs[tabs.length - 1]?.focus();
    onActivate(tabs.length - 1);
  }
}

function directionFor(
  from: number,
  to: number,
  count: number,
  loop: boolean,
): number {
  if (to === from) return 1;
  if (!loop || count <= 2) return to > from ? 1 : -1;

  const diff = (((to - from) % count) + count) % count;
  return diff <= count / 2 ? 1 : -1;
}

/* ─── Root ──────────────────────────────────────────────────── */

export interface CarouselProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange"
> {
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  loop?: boolean;
  autoplay?: boolean;
  autoplayInterval?: number;
  pauseOnHover?: boolean;
  orientation?: CarouselOrientation;
  draggable?: boolean;
  children: React.ReactNode;
}

export const Carousel = React.forwardRef<HTMLDivElement, CarouselProps>(
  function Carousel(
    {
      index: indexProp,
      defaultIndex = 0,
      onIndexChange,
      loop = false,
      autoplay = false,
      autoplayInterval = 4000,
      pauseOnHover = true,
      orientation = "horizontal",
      draggable = true,
      className,
      children,
      onKeyDown,
      ...props
    },
    ref,
  ) {
    const carouselId = React.useId();
    const [count, setCount] = React.useState(0);
    const [internalIndex, setInternalIndex] = React.useState(defaultIndex);
    const [direction, setDirection] = React.useState(1);
    const [isHovering, setIsHovering] = React.useState(false);
    const [isFocusWithin, setIsFocusWithin] = React.useState(false);
    const [isDragging, setIsDragging] = React.useState(false);
    const prefersReducedMotion = useReducedMotion();

    const isControlled = indexProp !== undefined;
    const requestedIndex = isControlled ? indexProp : internalIndex;
    const index =
      count > 0 ? Math.min(requestedIndex, count - 1) : requestedIndex;

    if (!isControlled && count > 0 && internalIndex > count - 1) {
      setInternalIndex(count - 1);
      setDirection(-1);
    }

    const select = React.useCallback(
      (next: number, dir?: number) => {
        if (count === 0) return;

        const clamped = loop
          ? ((next % count) + count) % count
          : Math.max(0, Math.min(next, count - 1));

        setDirection(dir ?? directionFor(index, clamped, count, loop));

        if (!isControlled) setInternalIndex(clamped);
        onIndexChange?.(clamped);
      },
      [count, index, loop, isControlled, onIndexChange],
    );

    const next = React.useCallback(() => select(index + 1, 1), [select, index]);

    const prev = React.useCallback(
      () => select(index - 1, -1),
      [select, index],
    );

    const canPrev = loop ? count > 1 : index > 0;
    const canNext = loop ? count > 1 : index < count - 1;

    React.useEffect(() => {
      if (isControlled && count > 0 && requestedIndex > count - 1) {
        onIndexChange?.(count - 1);
      }
    }, [count, isControlled, requestedIndex, onIndexChange]);

    const indexRef = React.useRef(index);
    const selectRef = React.useRef(select);

    React.useEffect(() => {
      indexRef.current = index;
      selectRef.current = select;
    });

    React.useEffect(() => {
      if (!autoplay || count <= 1) return;
      if (prefersReducedMotion) return;
      if (pauseOnHover && (isHovering || isFocusWithin || isDragging)) {
        return;
      }
      if (!canNext) return;

      const id = setInterval(() => {
        selectRef.current(indexRef.current + 1, 1);
      }, autoplayInterval);

      return () => clearInterval(id);
    }, [
      autoplay,
      autoplayInterval,
      count,
      canNext,
      isHovering,
      isFocusWithin,
      isDragging,
      pauseOnHover,
      prefersReducedMotion,
    ]);

    const registerCount = React.useCallback((n: number) => setCount(n), []);

    const isAutoplayPaused =
      Boolean(prefersReducedMotion) ||
      (pauseOnHover && (isHovering || isFocusWithin || isDragging));

    const ctx = React.useMemo<CarouselContextValue>(
      () => ({
        carouselId,
        orientation,
        index,
        count,
        loop,
        direction,
        autoplay,
        autoplayInterval,
        draggable,
        select,
        next,
        prev,
        canPrev,
        canNext,
        registerCount,
        setIsDragging,
      }),
      [
        carouselId,
        orientation,
        index,
        count,
        loop,
        direction,
        autoplay,
        autoplayInterval,
        draggable,
        select,
        next,
        prev,
        canPrev,
        canNext,
        registerCount,
      ],
    );

    return (
      <CarouselContext.Provider value={ctx}>
        <CarouselAutoplayPauseContext.Provider value={isAutoplayPaused}>
          <div
            ref={ref}
            role="region"
            data-slot="carousel"
            aria-label="Image carousel"
            aria-roledescription="carousel"
            className={cn(
              "group relative flex w-full flex-col gap-2 rounded-3xl border bg-sidebar p-2 text-card-foreground select-none",
              className,
            )}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            onFocusCapture={() => setIsFocusWithin(true)}
            onBlurCapture={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setIsFocusWithin(false);
              }
            }}
            onKeyDown={(e) => {
              const previousKey =
                orientation === "vertical" ? "ArrowUp" : "ArrowLeft";
              const nextKey =
                orientation === "vertical" ? "ArrowDown" : "ArrowRight";

              if (e.key === previousKey) {
                e.preventDefault();
                prev();
              } else if (e.key === nextKey) {
                e.preventDefault();
                next();
              }

              onKeyDown?.(e);
            }}
            {...props}
          >
            {children}
          </div>
        </CarouselAutoplayPauseContext.Provider>
      </CarouselContext.Provider>
    );
  },
);

Carousel.displayName = "Carousel";

/* ─── Item ──────────────────────────────────────────────────── */

export interface CarouselItemProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

export function CarouselItem({
  className,
  children,
  ...props
}: CarouselItemProps) {
  return (
    <div
      data-slot="carousel-item"
      className={cn("h-full w-full", className)}
      {...props}
    >
      {children}
    </div>
  );
}

CarouselItem.displayName = "CarouselItem";

/* ─── Title ───────────────────────────────── */

export function CarouselTitle({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="carousel-title"
      className={cn(
        "truncate px-1 text-xl font-medium text-foreground",
        className,
      )}
      {...props}
    />
  );
}

CarouselTitle.displayName = "CarouselTitle";

/* ─── Description ───────────────────────────────── */

export function CarouselDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="carousel-description"
      className={cn("px-1 text-sm", className)}
      {...props}
    />
  );
}

CarouselDescription.displayName = "CarouselDescription";

/* ─── Image & Thumbnail ───────────────────────────────── */

export function CarouselImage({
  src = "",
  alt = "",
  width = 2000,
  height = 2000,
  className,
  ...props
}: React.ComponentProps<typeof Image>) {
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      priority
      unoptimized
      loading="eager"
      data-slot="carousel-image"
      className={cn("object-cover border rounded-xl h-full w-full", className)}
      {...props}
    />
  );
}

CarouselImage.displayName = "CarouselImage";

/* ─── Text & Timestamp ────────────────────────────────── */

export function CarouselSubtitle({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="carousel-subtitle"
      className={cn(
        "px-1 text-xs font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

CarouselSubtitle.displayName = "CarouselSubtitle";

export function CarouselTimestamp({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="carousel-timestamp"
      className={cn(
        "px-1 text-[0.65rem] font-medium text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

CarouselTimestamp.displayName = "CarouselTimestamp";

/* ─── Content (viewport + drag + directional slide) ─────────── */

const SWIPE_DISTANCE_THRESHOLD = 60;
const SWIPE_VELOCITY_THRESHOLD = 500;

export interface CarouselContentProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children"
> {
  children: React.ReactNode;
}

export function CarouselContent({
  className,
  children,
  ...props
}: CarouselContentProps) {
  const {
    carouselId,
    orientation,
    index,
    count,
    loop,
    direction,
    draggable,
    next,
    prev,
    canPrev,
    canNext,
    setIsDragging,
    registerCount,
  } = useCarouselContext();

  const prefersReducedMotion = useReducedMotion();

  const items = React.useMemo(
    () => React.Children.toArray(children),
    [children],
  );

  React.useEffect(() => {
    registerCount(items.length);
  }, [items.length, registerCount]);

  const active = items[index];

  const slideVariants = {
    enter: (dir: number) => ({
      x:
        orientation === "horizontal" && !prefersReducedMotion
          ? dir > 0
            ? "22%"
            : "-22%"
          : 0,
      y:
        orientation === "vertical" && !prefersReducedMotion
          ? dir > 0
            ? "22%"
            : "-22%"
          : 0,
      opacity: 0,
      scale: prefersReducedMotion ? 1 : 0.97,
      filter: prefersReducedMotion ? "blur(0px)" : "blur(16px)",
    }),

    center: {
      x: "0%",
      y: "0%",
      opacity: 1,
      scale: 1,
      filter: "blur(0px)",
    },

    exit: (dir: number) => ({
      x:
        orientation === "horizontal" && !prefersReducedMotion
          ? dir > 0
            ? "-22%"
            : "22%"
          : 0,
      y:
        orientation === "vertical" && !prefersReducedMotion
          ? dir > 0
            ? "-22%"
            : "22%"
          : 0,
      opacity: 0,
      scale: prefersReducedMotion ? 1 : 0.97,
      filter: prefersReducedMotion ? "blur(0px)" : "blur(16px)",
    }),
  };

  const handleDragEnd = React.useCallback(
    (_event: PointerEvent, info: PanInfo) => {
      setIsDragging(false);

      const { offset, velocity } = info;
      const dragOffset = orientation === "vertical" ? offset.y : offset.x;
      const dragVelocity = orientation === "vertical" ? velocity.y : velocity.x;

      const swipedForward =
        dragOffset < -SWIPE_DISTANCE_THRESHOLD ||
        dragVelocity < -SWIPE_VELOCITY_THRESHOLD;

      const swipedBackward =
        dragOffset > SWIPE_DISTANCE_THRESHOLD ||
        dragVelocity > SWIPE_VELOCITY_THRESHOLD;

      if (swipedForward && (canNext || loop)) {
        next();
      } else if (swipedBackward && (canPrev || loop)) {
        prev();
      }
    },
    [orientation, canNext, canPrev, loop, next, prev, setIsDragging],
  );

  const handleDragStart = React.useCallback(() => {
    setIsDragging(true);
  }, [setIsDragging]);

  return (
    <div
      role="group"
      data-slot="carousel-content"
      aria-roledescription="slide"
      aria-label={count > 0 ? `${index + 1} of ${count}` : undefined}
      className={cn(
        "relative isolate overflow-hidden rounded-2xl border bg-background shadow-md transform-gpu",
        className,
      )}
      {...props}
    >
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={`${carouselId}-${index}`}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            duration: prefersReducedMotion ? 0 : 1.2,
            ease: [0.22, 1, 0.36, 1],
          }}
          drag={
            draggable && count > 1
              ? orientation === "vertical"
                ? "y"
                : "x"
              : false
          }
          dragConstraints={{
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
          }}
          dragElastic={prefersReducedMotion ? 0 : 0.65}
          dragTransition={
            prefersReducedMotion
              ? {
                  bounceStiffness: 0,
                  bounceDamping: 1000,
                }
              : {
                  bounceStiffness: 600,
                  bounceDamping: 40,
                }
          }
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          className={cn(
            "h-full w-full",
            draggable && count > 1 && "cursor-grab active:cursor-grabbing",
          )}
        >
          {active}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

CarouselContent.displayName = "CarouselContent";

/* ─── Previous / Next Controls ──────────────────────────────── */

const navButtonClass = cn(
  "flex size-9 items-center justify-center rounded-lg border bg-background text-foreground shadow-sm outline-none",
  "transition-[background-color,border-color,box-shadow,color,transform] duration-150",
  "hover:bg-muted",
  "active:translate-y-px motion-reduce:active:translate-y-0",
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  "disabled:pointer-events-none disabled:opacity-40",
  "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
);

export type CarouselControlProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
>;

export function CarouselPrevious({
  className,
  ...props
}: CarouselControlProps) {
  const { orientation, prev, canPrev } = useCarouselContext();
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={prev}
      disabled={!canPrev}
      aria-label="Previous slide"
      data-slot="carousel-previous"
      className={cn(navButtonClass, className)}
      transition={prefersReducedMotion ? { duration: 0 } : SPRING.slow}
      whileTap={canPrev && !prefersReducedMotion ? { scale: 0.94 } : undefined}
      {...props}
    >
      {orientation === "vertical" ? (
        <ChevronUp className="size-4" />
      ) : (
        <ChevronLeft className="size-4" />
      )}
    </motion.button>
  );
}

CarouselPrevious.displayName = "CarouselPrevious";

export function CarouselNext({ className, ...props }: CarouselControlProps) {
  const { orientation, next, canNext } = useCarouselContext();
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      data-slot="carousel-next"
      aria-label="Next slide"
      onClick={next}
      disabled={!canNext}
      whileTap={canNext && !prefersReducedMotion ? { scale: 0.94 } : undefined}
      transition={prefersReducedMotion ? { duration: 0 } : SPRING.slow}
      className={cn(navButtonClass, className)}
      {...props}
    >
      {orientation === "vertical" ? (
        <ChevronDown className="size-4 stroke-2" />
      ) : (
        <ChevronRight className="size-4 stroke-2" />
      )}
    </motion.button>
  );
}

CarouselNext.displayName = "CarouselNext";

/* ─── Autoplay Progress Animation ───────────────────────────── */

function useAutoplayProgress(
  active: boolean,
  resetKey: unknown,
  autoplayInterval: number,
  isAutoplayPaused: boolean,
) {
  const prefersReducedMotion = useReducedMotion();
  const controls = useAnimationControls();

  React.useEffect(() => {
    if (!active) return;
    controls.set({ scaleX: 0 });
  }, [active, resetKey, controls]);

  React.useEffect(() => {
    if (!active) return;

    if (isAutoplayPaused) {
      controls.stop();
      return;
    }

    controls.start({
      scaleX: 1,
      transition: {
        duration: prefersReducedMotion ? 0 : autoplayInterval / 1000,
        ease: "linear",
      },
    });
  }, [
    active,
    resetKey,
    isAutoplayPaused,
    autoplayInterval,
    controls,
    prefersReducedMotion,
  ]);

  return controls;
}

/* ─── Dots ──────────────────────────────────────────────────── */

function AutoplayDotFill({
  isActive,
  isComplete,
}: {
  isActive: boolean;
  isComplete: boolean;
}) {
  const { autoplayInterval } = useCarouselContext();
  const isAutoplayPaused = useCarouselAutoplayPaused();

  const controls = useAutoplayProgress(
    isActive,
    isActive,
    autoplayInterval,
    isAutoplayPaused,
  );

  if (isActive) {
    return (
      <span className="relative block h-2.5 w-10 overflow-hidden rounded-full bg-muted">
        <motion.span
          animate={controls}
          initial={{ scaleX: 0 }}
          style={{ transformOrigin: "left" }}
          className="absolute inset-0 rounded-full bg-primary"
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "block size-2.5 rounded-full transition-colors",
        isComplete ? "bg-primary" : "bg-foreground/20 hover:bg-foreground",
      )}
    />
  );
}

export type CarouselDotsProps = React.HTMLAttributes<HTMLDivElement>;

export function CarouselDots({ className, ...props }: CarouselDotsProps) {
  const { carouselId, orientation, index, count, autoplay, select } =
    useCarouselContext();

  const isVertical = orientation === "vertical";
  const prefersReducedMotion = useReducedMotion();

  if (count <= 1) return null;

  const dotButtonClass = "flex outline-none rounded-full";

  if (autoplay) {
    return (
      <div
        role="tablist"
        data-slot="carousel-dots"
        aria-label="Slide navigation"
        className={cn("flex items-center justify-center gap-1.5", className)}
        {...props}
      >
        {Array.from({ length: count }, (_, i) => (
          <button
            key={i}
            role="tab"
            type="button"
            data-slot="carousel-tab"
            onClick={() => select(i)}
            aria-selected={i === index}
            tabIndex={i === index ? 0 : -1}
            aria-label={`Go to slide ${i + 1}`}
            className={cn("py-1", dotButtonClass)}
            onKeyDown={(e) => handleTabRovingKeyDown(e, isVertical, select)}
          >
            <AutoplayDotFill isActive={i === index} isComplete={i < index} />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      data-slot="carousel-dots"
      aria-label="Slide navigation"
      className={cn("flex items-center justify-center gap-1.5", className)}
      {...props}
    >
      {Array.from({ length: count }, (_, i) => {
        const isActive = i === index;

        return (
          <button
            key={i}
            role="tab"
            type="button"
            data-slot="carousel-tab"
            aria-selected={isActive}
            onClick={() => select(i)}
            tabIndex={isActive ? 0 : -1}
            aria-label={`Go to slide ${i + 1}`}
            onKeyDown={(e) => handleTabRovingKeyDown(e, isVertical, select)}
            className={cn(
              "relative flex size-2.5 items-center justify-center",
              dotButtonClass,
            )}
          >
            <span className="relative size-2.5 overflow-hidden rounded-full bg-foreground/20">
              {isActive && (
                <motion.span
                  layoutId={
                    prefersReducedMotion
                      ? undefined
                      : `${carouselId}-active-dot`
                  }
                  className="absolute inset-0 rounded-full bg-primary"
                  transition={
                    prefersReducedMotion ? { duration: 0 } : SPRING.moderate
                  }
                />
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

CarouselDots.displayName = "CarouselDots";

/* ─── Thumbnails ────────────────────────────────────────────── */

export interface CarouselThumbnailsProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children"
> {
  children: React.ReactNode;
}

export function CarouselThumbnails({
  className,
  children,
  ...props
}: CarouselThumbnailsProps) {
  const { orientation, index, select } = useCarouselContext();
  const isVertical = orientation === "vertical";
  const items = React.Children.toArray(children);

  return (
    <div
      role="tablist"
      aria-label="Slide thumbnails"
      data-slot="carousel-thumbnails"
      className={cn("flex items-center gap-1.5", className)}
      {...props}
    >
      {items.map((child, i) => {
        const isActive = i === index;

        return (
          <button
            key={i}
            role="tab"
            type="button"
            data-slot="carousel-tab"
            aria-selected={isActive}
            onClick={() => select(i)}
            tabIndex={isActive ? 0 : -1}
            aria-label={`Go to slide ${i + 1}`}
            onKeyDown={(e) => handleTabRovingKeyDown(e, isVertical, select)}
            className={cn(
              "relative shrink-0 overflow-hidden rounded-lg border bg-muted outline-none transition-all duration-150",
              "focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              isActive
                ? "border-primary ring-2 ring-primary/25 opacity-100"
                : "border-border opacity-60 hover:opacity-95",
            )}
          >
            {child}
          </button>
        );
      })}
    </div>
  );
}

CarouselThumbnails.displayName = "CarouselThumbnails";

/* ─── Footer / Bar Wrapper ──────────────────────────────────── */

export type CarouselBarProps = React.HTMLAttributes<HTMLDivElement>;

export function CarouselBar({ className, ...props }: CarouselBarProps) {
  return (
    <div
      data-slot="carousel-bar"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background p-2.5 shadow-md",
        className,
      )}
      {...props}
    />
  );
}

CarouselBar.displayName = "CarouselBar";

/* ─── Counter ───────────────────────────────────────────────── */

export type CarouselCounterProps = React.HTMLAttributes<HTMLSpanElement>;

export function CarouselCounter({ className, ...props }: CarouselCounterProps) {
  const { index, count } = useCarouselContext();

  if (count <= 0) return null;

  return (
    <span
      data-slot="carousel-counter"
      className={cn(
        "inline-flex items-center rounded-md border bg-muted px-1.75 py-1.25 text-[0.65rem] font-medium tabular-nums text-muted-foreground shadow-md",
        className,
      )}
      {...props}
    >
      {index + 1} / {count}
    </span>
  );
}

CarouselCounter.displayName = "CarouselCounter";

/* ─── Progress (autoplay timing indicator) ─────────────────── */

export type CarouselProgressProps = React.HTMLAttributes<HTMLDivElement>;

export function CarouselProgress({
  className,
  ...props
}: CarouselProgressProps) {
  const { index, count, autoplay, autoplayInterval } = useCarouselContext();

  const isAutoplayPaused = useCarouselAutoplayPaused();
  const active = autoplay && count > 1;

  const controls = useAutoplayProgress(
    active,
    index,
    autoplayInterval,
    isAutoplayPaused,
  );

  if (!active) return null;

  return (
    <div
      data-slot="carousel-progress"
      aria-hidden="true"
      className={cn(
        "h-1.5 w-full overflow-hidden rounded-full bg-muted",
        className,
      )}
      {...props}
    >
      <motion.div
        animate={controls}
        initial={{ scaleX: 0 }}
        style={{ transformOrigin: "left" }}
        className="h-full w-full rounded-full bg-primary"
      />
    </div>
  );
}

CarouselProgress.displayName = "CarouselProgress";
