"use client";
import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "motion/react";
import { Drawer as BaseDrawer } from "@base-ui/react/drawer";

/* ─── Types & Motion Helpers ──────────────────────────────── */

export type DrawerSide = "bottom" | "top" | "left" | "right" | "fullscreen";

type DrawerContextValue = {
  side: DrawerSide;
  swipeDirection: "up" | "down" | "left" | "right";
  animated: boolean;
  staggerBlur: boolean;
  reduceMotion: boolean;
  open: boolean;
  setOpen: (nextOpen: boolean) => void;
  popupRef: React.RefObject<HTMLDivElement | null>;
};

const DrawerContext = React.createContext<DrawerContextValue>({
  side: "bottom",
  swipeDirection: "down",
  animated: true,
  staggerBlur: true,
  reduceMotion: false,
  open: false,
  setOpen: () => {},
  popupRef: { current: null },
});

export function useDrawerContext() {
  return React.useContext(DrawerContext);
}

const DRAWER_EASE = [0.23, 1, 0.32, 1] as const;

const outerShellTransition = {
  duration: 0.2,
  ease: DRAWER_EASE,
};

const innerPanelTransition = {
  duration: 0.5,
  delay: 0.1,
  ease: DRAWER_EASE,
};

function getDrawerBlurProps(
  index: number,
  enabled: boolean,
  reduceMotion: boolean,
) {
  if (!enabled) {
    return {
      initial: false as const,
      animate: { opacity: 1, y: 0, filter: "blur(0px)" },
      transition: { duration: 0 },
    };
  }

  if (reduceMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      transition: { duration: 0.14, delay: 0.12 + index * 0.04 },
    };
  }

  return {
    initial: { opacity: 0, y: 6, filter: "blur(10px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: {
      duration: 0.8,
      delay: 0.19 + index * 0.15,
      ease: DRAWER_EASE,
    },
  };
}

const sideSwipeDirection: Record<DrawerSide, "up" | "down" | "left" | "right"> =
  {
    bottom: "down",
    top: "up",
    left: "left",
    right: "right",
    fullscreen: "down",
  };

const sideLayout: Record<DrawerSide, string> = {
  bottom: cn(
    "fixed inset-x-0 bottom-0 z-50 mx-auto",
    "w-[min(calc(100vw-2rem),30rem)] max-h-[min(78dvh,32rem)]",
  ),
  top: cn(
    "fixed inset-x-0 top-0 z-50 mx-auto",
    "w-[min(calc(100vw-2rem),30rem)] max-h-[min(78dvh,32rem)]",
  ),
  left: cn(
    "fixed inset-y-0 left-0 z-50",
    "flex h-full w-[min(calc(100vw-1.5rem),24rem)] flex-col",
  ),
  right: cn(
    "fixed inset-y-0 right-0 z-50",
    "flex h-full w-[min(calc(100vw-1.5rem),24rem)] flex-col",
  ),
  fullscreen: cn(
    "fixed inset-0 z-50 mx-auto my-auto flex",
    "h-[85dvh] max-h-[85dvh] w-[85%]",
  ),
};

const drawerMotionBase = cn(
  "transition-[opacity,translate,scale] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]",
  "data-[ending-style]:duration-200",
  "motion-reduce:transition-none",
);

const sideMotion: Record<DrawerSide, string> = {
  bottom: cn(
    drawerMotionBase,
    "translate-y-[calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px))]",
    "data-[starting-style]:translate-y-[105%] data-[ending-style]:translate-y-[105%]",
    "motion-reduce:data-[starting-style]:translate-y-0 motion-reduce:data-[ending-style]:translate-y-0",
  ),
  top: cn(
    drawerMotionBase,
    "translate-y-[calc(var(--drawer-snap-point-offset,0px)+var(--drawer-swipe-movement-y,0px))]",
    "data-[starting-style]:-translate-y-[105%] data-[ending-style]:-translate-y-[105%]",
    "motion-reduce:data-[starting-style]:translate-y-0 motion-reduce:data-[ending-style]:translate-y-0",
  ),
  left: cn(
    drawerMotionBase,
    "translate-x-[var(--drawer-swipe-movement-x,0px)]",
    "data-[starting-style]:-translate-x-full data-[ending-style]:-translate-x-full",
    "motion-reduce:data-[starting-style]:translate-x-0 motion-reduce:data-[ending-style]:translate-x-0",
  ),
  right: cn(
    drawerMotionBase,
    "translate-x-[var(--drawer-swipe-movement-x,0px)]",
    "data-[starting-style]:translate-x-full data-[ending-style]:translate-x-full",
    "motion-reduce:data-[starting-style]:translate-x-0 motion-reduce:data-[ending-style]:translate-x-0",
  ),
  fullscreen: cn(
    drawerMotionBase,
    "translate-y-[var(--drawer-swipe-movement-y,0px)]",
    "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
    "data-[starting-style]:scale-[0.98] data-[ending-style]:scale-[0.98]",
    "motion-reduce:data-[starting-style]:scale-100 motion-reduce:data-[ending-style]:scale-100",
  ),
};

/* ─── 1. Drawer (Root) ──────────────────────────────────────── */

export interface DrawerProps extends Omit<
  React.ComponentPropsWithoutRef<typeof BaseDrawer.Root>,
  "onOpenChange" | "swipeDirection" | "children"
> {
  side?: DrawerSide;
  swipeDirection?: "up" | "down" | "left" | "right";
  onOpenChange?: (open: boolean) => void;
  /** Enables layered outer/inner motion shells (default: true). */
  animated?: boolean;
  /** Enables sequential blur(10px) reveal on drawer content (default: true). */
  staggerBlur?: boolean;
  children: React.ReactNode;
}

export function Drawer({
  side = "bottom",
  swipeDirection: swipeDirectionProp,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  snapPoints,
  modal = true,
  animated = true,
  staggerBlur = true,
  children,
  ...props
}: DrawerProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const popupRef = React.useRef<HTMLDivElement | null>(null);

  const resolvedSwipeDirection = swipeDirectionProp ?? sideSwipeDirection[side];

  const setOpen = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange],
  );

  const prefersReduced = useReducedMotion();
  const value = React.useMemo<DrawerContextValue>(
    () => ({
      side,
      swipeDirection: resolvedSwipeDirection,
      animated,
      staggerBlur: animated && staggerBlur,
      reduceMotion: Boolean(prefersReduced),
      open,
      setOpen,
      popupRef,
    }),
    [
      side,
      resolvedSwipeDirection,
      animated,
      staggerBlur,
      prefersReduced,
      open,
      setOpen,
    ],
  );

  return (
    <DrawerContext.Provider value={value}>
      <BaseDrawer.Root
        data-slot="drawer"
        open={open}
        modal={modal}
        swipeDirection={resolvedSwipeDirection}
        snapPoints={
          side === "bottom" || side === "top" ? snapPoints : undefined
        }
        onOpenChange={(next) => setOpen(next)}
        {...props}
      >
        {children}
      </BaseDrawer.Root>
    </DrawerContext.Provider>
  );
}

/* ─── 2. DrawerTrigger ──────────────────────────────────────── */

export interface DrawerTriggerProps extends React.ComponentPropsWithoutRef<
  typeof BaseDrawer.Trigger
> {
  asChild?: boolean;
}

export function DrawerTrigger({
  asChild = false,
  children,
  ...props
}: DrawerTriggerProps) {
  if (asChild && React.isValidElement(children)) {
    const nativeButton =
      typeof children.type === "string" ? children.type === "button" : true;
    return (
      <BaseDrawer.Trigger
        data-slot="drawer-trigger"
        nativeButton={nativeButton}
        render={children as React.ReactElement}
        {...props}
      />
    );
  }
  return (
    <BaseDrawer.Trigger data-slot="drawer-trigger" {...props}>
      {children}
    </BaseDrawer.Trigger>
  );
}

/* ─── 3. DrawerPortal & DrawerClose ─────────────────────────── */

export function DrawerPortal({
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseDrawer.Portal>) {
  return <BaseDrawer.Portal data-slot="drawer-portal" {...props} />;
}

export interface DrawerCloseProps extends React.ComponentPropsWithoutRef<
  typeof BaseDrawer.Close
> {
  asChild?: boolean;
}

export function DrawerClose({
  asChild = false,
  children,
  ...props
}: DrawerCloseProps) {
  if (asChild && React.isValidElement(children)) {
    const nativeButton =
      typeof children.type === "string" ? children.type === "button" : true;
    return (
      <BaseDrawer.Close
        data-slot="drawer-close"
        nativeButton={nativeButton}
        render={children as React.ReactElement}
        {...props}
      />
    );
  }
  return (
    <BaseDrawer.Close data-slot="drawer-close" {...props}>
      {children}
    </BaseDrawer.Close>
  );
}

/* ─── 4. DrawerBackdrop / DrawerOverlay ─────────────────────── */

export type DrawerBackdropProps = React.ComponentPropsWithoutRef<
  typeof BaseDrawer.Backdrop
>;

export function DrawerBackdrop({ className, ...props }: DrawerBackdropProps) {
  return (
    <BaseDrawer.Backdrop
      data-slot="drawer-overlay"
      className={cn(
        "fixed inset-0 z-40 min-h-dvh bg-background/10 backdrop-blur-sm select-none",
        "opacity-[max(var(--drawer-overlay-min-opacity,0),calc(1-var(--drawer-swipe-progress,0)))]",
        "transition-opacity duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]",
        "data-ending-style:pointer-events-none data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0",
        "motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

export const DrawerOverlay = DrawerBackdrop;

/* ─── 5. DrawerHandle & DrawerSwipeHandle ───────────────────── */

export interface DrawerHandleProps extends React.HTMLAttributes<HTMLDivElement> {
  position?: "top" | "bottom";
  /** Fraction of drawer height required to close on drag release (default: 1 / 3). */
  closeThresholdRatio?: number;
}

export function DrawerHandle({
  position = "top",
  closeThresholdRatio = 1 / 3,
  className,
  onPointerDown,
  ...props
}: DrawerHandleProps) {
  const { setOpen, popupRef, reduceMotion } = useDrawerContext();
  const [dragging, setDragging] = React.useState(false);

  const handlePointerDown = React.useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerDown?.(e);
      if (e.button !== 0 && e.pointerType === "mouse") return;

      const popup = popupRef.current;
      if (!popup) return;

      const handleEl = e.currentTarget;
      handleEl.setPointerCapture(e.pointerId);

      const startY = e.clientY;
      const drawerHeight = popup.getBoundingClientRect().height || 320;
      const thresholdPx = drawerHeight * closeThresholdRatio;
      let dragOffsetY = 0;

      // Drag direction matches handle position:
      // - Top handle dragged downward (+Y) moves drawer downward and closes downward.
      // - Bottom handle dragged upward (-Y) moves drawer upward and closes upward.
      const closeDirectionSign = position === "top" ? 1 : -1;

      setDragging(true);
      popup.style.transition = "none";

      const handlePointerMove = (moveEvent: PointerEvent) => {
        const deltaY = moveEvent.clientY - startY;
        const directionalDelta =
          closeDirectionSign === 1 ? Math.max(0, deltaY) : Math.min(0, deltaY);

        dragOffsetY = directionalDelta;
        popup.style.transform = `translate3d(0px, ${dragOffsetY}px, 0px)`;
      };

      const cleanupListeners = () => {
        setDragging(false);
        handleEl.removeEventListener("pointermove", handlePointerMove);
        handleEl.removeEventListener("pointerup", handlePointerUp);
        handleEl.removeEventListener("pointercancel", handlePointerUp);
        if (handleEl.hasPointerCapture(e.pointerId)) {
          handleEl.releasePointerCapture(e.pointerId);
        }
      };

      const finishCloseInDirection = () => {
        const target = popupRef.current;
        if (!target) {
          setOpen(false);
          return;
        }

        const exitY =
          closeDirectionSign === 1
            ? Math.max(dragOffsetY, drawerHeight + 32)
            : Math.min(dragOffsetY, -(drawerHeight + 32));

        if (reduceMotion) {
          target.style.transition = "";
          target.style.transform = "";
          setOpen(false);
          return;
        }

        target.style.transition =
          "transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms cubic-bezier(0.22, 1, 0.36, 1)";
        target.style.transform = `translate3d(0px, ${exitY}px, 0px)`;
        target.style.opacity = "0";

        window.setTimeout(() => {
          const el = popupRef.current;
          if (el) {
            el.style.transition = "";
            el.style.transform = "";
            el.style.opacity = "";
          }
          // Close only after the directional exit animation completes so Base UI
          // does not snap back or replay a conflicting closing transform.
          setOpen(false);
        }, 220);
      };

      const snapBackToOrigin = () => {
        const target = popupRef.current;
        if (!target) return;

        if (reduceMotion) {
          target.style.transition = "";
          target.style.transform = "";
          target.style.opacity = "";
          return;
        }

        target.style.transition =
          "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)";
        target.style.transform = "translate3d(0px, 0px, 0px)";

        window.setTimeout(() => {
          const el = popupRef.current;
          if (el) {
            el.style.transition = "";
            el.style.transform = "";
          }
        }, 240);
      };

      const handlePointerUp = () => {
        cleanupListeners();
        const draggedDistance = Math.abs(dragOffsetY);

        if (draggedDistance >= thresholdPx) {
          finishCloseInDirection();
        } else {
          snapBackToOrigin();
        }
      };

      handleEl.addEventListener("pointermove", handlePointerMove);
      handleEl.addEventListener("pointerup", handlePointerUp);
      handleEl.addEventListener("pointercancel", handlePointerUp);
    },
    [
      closeThresholdRatio,
      onPointerDown,
      popupRef,
      position,
      reduceMotion,
      setOpen,
    ],
  );

  return (
    <div
      data-slot="drawer-handle"
      data-dragging={dragging ? "" : undefined}
      aria-hidden="true"
      onPointerDown={handlePointerDown}
      className={cn(
        "relative z-10 flex shrink-0 cursor-grab touch-none justify-center select-none active:cursor-grabbing",
        position === "top" ? "pb-2.5" : "pt-2.5",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "h-1.5 w-10 rounded-full transition-colors",
          dragging ? "bg-foreground/60" : "bg-muted-foreground/35",
        )}
      />
    </div>
  );
}

export function DrawerSwipeHandle({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-swipe-handle"
      aria-hidden="true"
      className={cn(
        "relative z-10 flex shrink-0 cursor-grab transition-opacity duration-200 select-none active:cursor-grabbing",
        "group-data-nested-drawer-open/drawer-popup:opacity-0 group-data-nested-drawer-swiping/drawer-popup:opacity-100",
        "group-data-[swipe-axis=x]/drawer-popup:h-full group-data-[swipe-axis=x]/drawer-popup:w-3 group-data-[swipe-axis=x]/drawer-popup:items-center",
        "group-data-[swipe-axis=y]/drawer-popup:h-3 group-data-[swipe-axis=y]/drawer-popup:w-full group-data-[swipe-axis=y]/drawer-popup:justify-center",
        "group-data-[swipe-direction=down]/drawer-popup:items-end",
        "group-data-[swipe-direction=left]/drawer-popup:order-last group-data-[swipe-direction=left]/drawer-popup:justify-start",
        "group-data-[swipe-direction=right]/drawer-popup:justify-end",
        "group-data-[swipe-direction=up]/drawer-popup:order-last group-data-[swipe-direction=up]/drawer-popup:items-start",
        "after:block after:shrink-0 after:rounded-full after:bg-muted-foreground/30",
        "group-data-[swipe-axis=x]/drawer-popup:after:h-25 group-data-[swipe-axis=x]/drawer-popup:after:w-1.5",
        "group-data-[swipe-axis=y]/drawer-popup:after:h-1.5 group-data-[swipe-axis=y]/drawer-popup:after:w-25",
        className,
      )}
      {...props}
    />
  );
}

/* ─── 6. DrawerHeader ───────────────────────────────────────── */

export interface DrawerHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  blurIndex?: number;
}

export function DrawerHeader({
  className,
  blurIndex = 0,
  children,
  ...props
}: DrawerHeaderProps) {
  const { staggerBlur, reduceMotion } = useDrawerContext();
  const motionProps = getDrawerBlurProps(blurIndex, staggerBlur, reduceMotion);

  return (
    <motion.div
      data-slot="drawer-header"
      className={cn("shrink-0 pb-3", className)}
      {...motionProps}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}

/* ─── 7. DrawerBody ─────────────────────────────────────────── */

export interface DrawerBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  blurIndex?: number;
}

export function DrawerBody({
  className,
  blurIndex = 1,
  children,
  ...props
}: DrawerBodyProps) {
  const { staggerBlur, reduceMotion } = useDrawerContext();
  const motionProps = getDrawerBlurProps(blurIndex, staggerBlur, reduceMotion);

  return (
    <motion.div
      data-slot="drawer-body"
      className={cn("py-2", className)}
      {...motionProps}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}

/* ─── 8. DrawerScrollBody ───────────────────────────────────── */

const drawerScrollBodyClass = cn(
  "min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y",
  "[&_input]:select-text [&_textarea]:select-text [&_[contenteditable=true]]:select-text",
);

export interface DrawerScrollBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  blurIndex?: number;
}

export function DrawerScrollBody({
  className,
  blurIndex = 1,
  children,
  ...props
}: DrawerScrollBodyProps) {
  const { staggerBlur, reduceMotion } = useDrawerContext();
  const motionProps = getDrawerBlurProps(blurIndex, staggerBlur, reduceMotion);

  return (
    <motion.div
    {...motionProps}
      data-slot="drawer-scroll-body"
      className={cn(drawerScrollBodyClass, className)}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}

/* ─── 9. DrawerSection ──────────────────────────────────────── */

export interface DrawerSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  label?: string;
  blurIndex?: number;
}

export function DrawerSection({
  label,
  blurIndex = 1,
  className,
  children,
  ...props
}: DrawerSectionProps) {
  const { staggerBlur, reduceMotion } = useDrawerContext();
  const motionProps = getDrawerBlurProps(blurIndex, staggerBlur, reduceMotion);

  return (
    <motion.section
      data-slot="drawer-section"
      className={cn("space-y-2", className)}
      {...motionProps}
      {...(props as React.ComponentProps<typeof motion.section>)}
    >
      {label ? (
        <h3 className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          {label}
        </h3>
      ) : null}
      {children}
    </motion.section>
  );
}

/* ─── 10. DrawerInset ───────────────────────────────────────── */

export interface DrawerInsetProps extends React.HTMLAttributes<HTMLDivElement> {
  blurIndex?: number;
}

export function DrawerInset({
  blurIndex = 1,
  className,
  children,
  ...props
}: DrawerInsetProps) {
  const { staggerBlur, reduceMotion } = useDrawerContext();
  const motionProps = getDrawerBlurProps(blurIndex, staggerBlur, reduceMotion);

  return (
    <motion.div
      data-slot="drawer-inset"
      className={cn("rounded-lg border bg-muted/40 p-3 text-xs", className)}
      {...motionProps}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}

/* ─── 11. DrawerActionGroup ─────────────────────────────────── */

export interface DrawerActionGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  stackOnMobile?: boolean;
}

export function DrawerActionGroup({
  stackOnMobile = true,
  className,
  children,
  ...props
}: DrawerActionGroupProps) {
  return (
    <div
      data-slot="drawer-action-group"
      className={cn(
        "flex gap-2",
        stackOnMobile
          ? "flex-col sm:flex-row sm:items-center"
          : "flex-wrap items-center",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/* ─── 12. DrawerFooter ──────────────────────────────────────── */

export interface DrawerFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  blurIndex?: number;
}

export function DrawerFooter({
  className,
  blurIndex = 2,
  children,
  ...props
}: DrawerFooterProps) {
  const { staggerBlur, reduceMotion } = useDrawerContext();
  const motionProps = getDrawerBlurProps(blurIndex, staggerBlur, reduceMotion);

  return (
    <motion.div
      data-slot="drawer-footer"
      className={cn(
        "flex shrink-0 flex-col-reverse gap-2 pt-3 sm:flex-row sm:justify-end",
        className,
      )}
      {...motionProps}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}

/* ─── 13. DrawerTitle ───────────────────────────────────────── */

export function DrawerTitle({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseDrawer.Title>) {
  return (
    <BaseDrawer.Title
      data-slot="drawer-title"
      className={cn(
        "pr-8 text-base sm:text-lg font-medium",
        className,
      )}
      {...props}
    />
  );
}

/* ─── 14. DrawerDescription ─────────────────────────────────── */

export function DrawerDescription({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseDrawer.Description>) {
  return (
    <BaseDrawer.Description
      data-slot="drawer-description"
      className={cn(
        "mt-1 text-xs sm:text-sm text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

/* ─── 15. DrawerBlurItem ────────────────────────────────────── */

export interface DrawerBlurItemProps extends React.HTMLAttributes<HTMLDivElement> {
  index?: number;
}

export function DrawerBlurItem({
  index = 0,
  className,
  children,
  ...props
}: DrawerBlurItemProps) {
  const { staggerBlur, reduceMotion } = useDrawerContext();
  const motionProps = getDrawerBlurProps(index, staggerBlur, reduceMotion);

  return (
    <motion.div
      data-slot="drawer-blur-item"
      className={cn(className)}
      {...motionProps}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}

/* ─── 16. DrawerContent ─────────────────────────────────────── */

export interface DrawerContentProps {
  children: React.ReactNode;
  className?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  container?: React.ComponentPropsWithoutRef<
    typeof BaseDrawer.Portal
  >["container"];
  showHandle?: boolean;
  showClose?: boolean;
  animated?: boolean;
  staggerBlur?: boolean;
}

export function DrawerContent({
  children,
  className,
  title,
  description,
  container,
  showHandle = true,
  showClose = true,
  animated: animatedProp,
  staggerBlur: staggerBlurProp,
}: DrawerContentProps) {
  const {
    side,
    swipeDirection,
    animated: ctxAnimated,
    staggerBlur: ctxStaggerBlur,
    reduceMotion,
    open,
    setOpen,
    popupRef,
  } = React.useContext(DrawerContext);

  const animated = animatedProp ?? ctxAnimated;
  const staggerBlur = animated && (staggerBlurProp ?? ctxStaggerBlur);

  const isFullscreen = side === "fullscreen";
  const isBottom = side === "bottom";
  const isTop = side === "top";
  const isHorizontal = side === "left" || side === "right";
  const showGrabHandle = showHandle && (isBottom || isTop);
  const swipeAxis =
    swipeDirection === "down" || swipeDirection === "up" ? "y" : "x";

  const mergedCtx = React.useMemo<DrawerContextValue>(
    () => ({
      side,
      swipeDirection,
      animated,
      staggerBlur,
      reduceMotion,
      open,
      setOpen,
      popupRef,
    }),
    [
      side,
      swipeDirection,
      animated,
      staggerBlur,
      reduceMotion,
      open,
      setOpen,
      popupRef,
    ],
  );

  return (
    <DrawerPortal container={container}>
      <DrawerBackdrop />
      <BaseDrawer.Viewport
        data-slot="drawer-viewport"
        className={cn(
          "fixed inset-0 z-50 flex outline-none",
          isFullscreen && "items-center justify-center p-4 sm:p-6",
          isBottom && "items-end justify-center p-4",
          isTop && "items-start justify-center p-4",
          side === "left" && "items-stretch justify-start p-3",
          side === "right" && "items-stretch justify-end p-3",
        )}
      >
        <BaseDrawer.Popup
          ref={popupRef}
          data-slot="drawer-popup"
          data-swipe-axis={swipeAxis}
          data-swipe-direction={swipeDirection}
          className={cn(
            "group/drawer-popup",
            sideLayout[side],
            sideMotion[side],
            "relative flex min-h-0 flex-col outline-none",
            className,
          )}
        >
          <BaseDrawer.Content
            data-slot="drawer-content"
            className="relative flex min-h-0 flex-1 flex-col"
          >
            <DrawerContext.Provider value={mergedCtx}>
              <motion.div
                data-slot="drawer-outer-shell"
                initial={
                  animated
                    ? reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.96 }
                    : false
                }
                animate={{ opacity: 1, scale: 1 }}
                transition={animated ? outerShellTransition : { duration: 0 }}
                className={cn(
                  "relative flex min-h-0 flex-1 flex-col rounded-2xl border border-border bg-background/50 p-1 shadow-lg backdrop-blur-sm",
                  isHorizontal && "h-full",
                )}
              >
                <motion.div
                  data-slot="drawer-inner-panel"
                  initial={
                    animated
                      ? reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.985, y: 6 }
                      : false
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={animated ? innerPanelTransition : { duration: 0 }}
                  className={cn(
                    "relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border bg-sidebar p-4 text-card-foreground shadow-sm sm:p-5",
                  )}
                >
                  {isBottom && showGrabHandle ? (
                    <DrawerHandle position="top" />
                  ) : null}

                  {title || description ? (
                    <DrawerHeader blurIndex={0} className="pr-8">
                      {title ? <DrawerTitle>{title}</DrawerTitle> : null}
                      {description ? (
                        <DrawerDescription>{description}</DrawerDescription>
                      ) : null}
                    </DrawerHeader>
                  ) : (
                    <BaseDrawer.Title className="sr-only">
                      Drawer
                    </BaseDrawer.Title>
                  )}

                  {isFullscreen ? (
                    <DrawerScrollBody blurIndex={1} className="mx-auto flex w-full flex-1 flex-col py-2">
                        {children}
                    </DrawerScrollBody>
                  ) : (
                    <DrawerScrollBody blurIndex={1} className="flex flex-col">
                      {children}
                    </DrawerScrollBody>
                  )}

                  {isTop && showGrabHandle ? (
                    <DrawerHandle position="bottom" />
                  ) : null}

                  {showClose ? (
                    <BaseDrawer.Close
                      aria-label="Close drawer"
                      className={cn(
                        "absolute top-3.5 right-3.5 z-10 inline-flex size-8 items-center justify-center rounded-lg",
                        "border border-transparent text-muted-foreground transition-colors",
                        "hover:border-border hover:bg-muted hover:text-foreground",
                        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      )}
                    >
                      <X className="size-4" />
                    </BaseDrawer.Close>
                  ) : null}
                </motion.div>
              </motion.div>
            </DrawerContext.Provider>
          </BaseDrawer.Content>
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </DrawerPortal>
  );
}
