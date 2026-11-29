"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export type SheetSide = "left" | "right" | "top" | "bottom";

const modalSurfaceClass =
  "isolate overflow-hidden rounded-2xl border border-border/80 bg-background/55 p-1 shadow-xl backdrop-blur-sm";

const innerPanelClass =
  "relative flex h-full min-h-0 flex-col rounded-xl border border-foreground/15 bg-sidebar text-card-foreground shadow-xs";

const backdropClass = cn(
  "fixed inset-0 z-10001 bg-(--primitive-backdrop)",
  "transition-opacity duration-(--primitive-motion-slow) ease-(--primitive-ease,cubic-bezier(0.23,1,0.32,1))",
  "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
  "motion-reduce:transition-none",
);

const sheetMotionBase = cn(
  "transition-[opacity,translate] duration-(--primitive-motion-slow) ease-(--primitive-ease,cubic-bezier(0.23,1,0.32,1))",
  "data-[ending-style]:duration-(--primitive-motion-slow-exit)",
  "motion-reduce:transition-none motion-reduce:data-[starting-style]:translate-x-0 motion-reduce:data-[starting-style]:translate-y-0 motion-reduce:data-[ending-style]:translate-x-0 motion-reduce:data-[ending-style]:translate-y-0",
);

const sideMotion: Record<SheetSide, string> = {
  left: cn(
    sheetMotionBase,
    "data-[starting-style]:-translate-x-full data-[ending-style]:-translate-x-full",
  ),
  right: cn(
    sheetMotionBase,
    "data-[starting-style]:translate-x-full data-[ending-style]:translate-x-full",
  ),
  top: cn(
    sheetMotionBase,
    "data-[starting-style]:-translate-y-[105%] data-[ending-style]:-translate-y-[105%]",
  ),
  bottom: cn(
    sheetMotionBase,
    "data-[starting-style]:translate-y-[105%] data-[ending-style]:translate-y-[105%]",
  ),
};

const sideLayout: Record<SheetSide, string> = {
  left: "fixed inset-y-0 left-0 z-10001 flex h-full w-[min(100vw,25rem)] flex-col rounded-l-none",
  right:
    "fixed inset-y-0 right-0 z-10001 flex h-full w-[min(100vw,25rem)] flex-col rounded-r-none",
  top: "fixed top-4 left-1/2 z-10001 max-h-[82dvh] w-[min(calc(100vw-2rem),32rem)] max-w-full -translate-x-1/2",
  bottom:
    "fixed bottom-4 left-1/2 z-10001 max-h-[85dvh] w-[min(calc(100vw-2rem),34rem)] max-w-full -translate-x-1/2",
};

const SHEET_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface SheetContextValue {
  side: SheetSide;
  staggerBlur: boolean;
  isOpen: boolean;
}

const SheetContext = React.createContext<SheetContextValue>({
  side: "right",
  staggerBlur: true,
  isOpen: false,
});

function useSheetContext() {
  return React.useContext(SheetContext);
}

function hasSheetTitle(children: React.ReactNode): boolean {
  return React.Children.toArray(children).some((child) => {
    if (!React.isValidElement(child)) return false;
    if (child.type === SheetTitle || child.type === BaseDialog.Title) {
      return true;
    }
    return hasSheetTitle(
      (child.props as { children?: React.ReactNode }).children,
    );
  });
}

function getSlideOffset(side: SheetSide) {
  switch (side) {
    case "left":
      return { x: "-100%", y: 0 };
    case "right":
      return { x: "100%", y: 0 };
    case "top":
      return { x: 0, y: "-105%" };
    case "bottom":
      return { x: 0, y: "105%" };
  }
}

export interface SheetProps extends Omit<
  React.ComponentPropsWithoutRef<typeof BaseDialog.Root>,
  "onOpenChange"
> {
  onOpenChange?: (open: boolean) => void;
  persistent?: boolean;
}

export function Sheet({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  modal = true,
  persistent = false,
  children,
  ...props
}: SheetProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange],
  );

  return (
    <BaseDialog.Root
      open={open}
      modal={modal}
      disablePointerDismissal={persistent}
      onOpenChange={(nextOpen) => handleOpenChange(nextOpen)}
      {...props}
    >
      {children}
    </BaseDialog.Root>
  );
}

export interface SheetTriggerProps extends React.ComponentPropsWithoutRef<
  typeof BaseDialog.Trigger
> {
  asChild?: boolean;
}

export function SheetTrigger({
  asChild = false,
  children,
  ...props
}: SheetTriggerProps) {
  if (asChild && React.isValidElement(children)) {
    const nativeButton =
      typeof children.type === "string" ? children.type === "button" : true;
    return (
      <BaseDialog.Trigger
        nativeButton={nativeButton}
        render={children as React.ReactElement}
        {...props}
      />
    );
  }
  return <BaseDialog.Trigger {...props}>{children}</BaseDialog.Trigger>;
}

export interface SheetCloseProps extends React.ComponentPropsWithoutRef<
  typeof BaseDialog.Close
> {
  asChild?: boolean;
}

export function SheetClose({
  asChild = false,
  children,
  ...props
}: SheetCloseProps) {
  if (asChild && React.isValidElement(children)) {
    const nativeButton =
      typeof children.type === "string" ? children.type === "button" : true;
    return (
      <BaseDialog.Close
        nativeButton={nativeButton}
        render={children as React.ReactElement}
        {...props}
      />
    );
  }
  return <BaseDialog.Close {...props}>{children}</BaseDialog.Close>;
}

export type SheetOverlayProps = React.ComponentPropsWithoutRef<
  typeof BaseDialog.Backdrop
>;

export function SheetOverlay({ className, ...props }: SheetOverlayProps) {
  return (
    <BaseDialog.Backdrop className={cn(backdropClass, className)} {...props} />
  );
}

export interface SheetContentProps extends React.ComponentPropsWithoutRef<
  typeof BaseDialog.Popup
> {
  side?: SheetSide;
  showClose?: boolean;
  staggerBlur?: boolean;
  container?: React.ComponentPropsWithoutRef<
    typeof BaseDialog.Portal
  >["container"];
  accessibilityTitle?: string;
}

export function SheetContent({
  className,
  children,
  side = "right",
  showClose = true,
  staggerBlur = true,
  container,
  accessibilityTitle = "Sheet",
  ...props
}: SheetContentProps) {
  const prefersReducedMotion = useReducedMotion();
  const hasProvidedTitle = hasSheetTitle(children);
  const offset = getSlideOffset(side);

  return (
    <SheetContext.Provider value={{ side, staggerBlur, isOpen: true }}>
      <BaseDialog.Portal container={container}>
        <BaseDialog.Backdrop className={backdropClass} />
        <BaseDialog.Viewport className="fixed inset-0 z-10001 outline-none">
          <BaseDialog.Popup
            data-surface="modal"
            data-wensity-primitive=""
            className={cn(
              sideLayout[side],
              modalSurfaceClass,
              sideMotion[side],
              "outline-none",
              className,
            )}
            {...props}
          >
            {hasProvidedTitle ? null : (
              <BaseDialog.Title className="sr-only">
                {accessibilityTitle}
              </BaseDialog.Title>
            )}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${side}-${staggerBlur ? "blur" : "sharp"}`}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        x: offset.x,
                        y: offset.y,
                        filter: staggerBlur ? "blur(12px)" : "blur(0px)",
                      }
                }
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : {
                        opacity: 1,
                        x: 0,
                        y: 0,
                        filter: "blur(0px)",
                      }
                }
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        x: offset.x,
                        y: offset.y,
                        filter: staggerBlur ? "blur(8px)" : "blur(0px)",
                      }
                }
                transition={{
                  duration: 0.6,
                  ease: SHEET_EASE,
                }}
                className={innerPanelClass}
              >
                {children}
                {showClose ? (
                  <BaseDialog.Close
                    className={cn(
                      "border border-transparent text-muted-foreground",
                      "hover:border-border hover:bg-(--primitive-surface-hover) hover:text-foreground",
                      "focus-visible:ring-2 focus-visible:ring-(--primitive-ring) focus-visible:outline-none",
                      "transition-[background-color,border-color,color] duration-(--primitive-motion-fast) ease-(--primitive-ease)",
                      "absolute top-3.5 right-3.5 z-10 inline-flex size-8 items-center justify-center rounded-md",
                    )}
                    aria-label="Close"
                  >
                    <X strokeWidth={1.75} className="size-4" />
                  </BaseDialog.Close>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </SheetContext.Provider>
  );
}

export function SheetHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-carve="bottom"
      className={cn("px-5 py-4 sm:px-6 sm:py-5", className)}
      {...props}
    />
  );
}

export function SheetToolbar({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 border-b px-5 py-2.5 sm:px-6",
        className,
      )}
      {...props}
    />
  );
}

export function SheetBody({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("min-h-0 flex-1 px-5 py-4 sm:px-6 sm:py-5", className)}
      {...props}
    />
  );
}

export function SheetScrollBody({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6 sm:py-5",
        className,
      )}
      {...props}
    />
  );
}

export function SheetDivider({
  label,
  className,
}: {
  label?: string;
  className?: string;
}) {
  if (!label) {
    return (
      <div
        role="separator"
        className={cn("my-2 h-px w-full bg-border", className)}
      />
    );
  }
  return (
    <div
      role="separator"
      className={cn("my-3 flex items-center gap-2.5", className)}
    >
      <div className="h-px flex-1 bg-border" />
      <span className="font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
        {label}
      </span>
      <div className="h-px flex-1 bg-border" />
    </div>
  );
}

export interface SheetBlurItemProps {
  index?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export function SheetBlurItem({
  index = 0,
  className,
  style,
  children,
}: SheetBlurItemProps) {
  const { staggerBlur } = useSheetContext();
  const prefersReducedMotion = useReducedMotion();
  const delay = staggerBlur ? Math.min(index, 12) * 0.2 : 0;

  return (
    <motion.div
      initial={
        prefersReducedMotion || !staggerBlur
          ? { opacity: 1, filter: "blur(0px)", y: 0 }
          : { opacity: 0, filter: "blur(10px)", y: 20 }
      }
      animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
      transition={{
        duration: 0.6,
        delay,
        ease: SHEET_EASE,
      }}
      style={style}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

export interface SheetSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  blurIndex?: number;
}

export function SheetSection({
  label,
  blurIndex = 0,
  className,
  children,
  ...props
}: SheetSectionProps) {
  return (
    <SheetBlurItem index={blurIndex} className="space-y-2">
      <p className="font-mono text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <div className={cn(className)} {...props}>
        {children}
      </div>
    </SheetBlurItem>
  );
}

export interface SheetMetaRowProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: React.ReactNode;
  blurIndex?: number;
}

export function SheetMetaRow({
  label,
  value,
  blurIndex = 0,
  className,
  ...props
}: SheetMetaRowProps) {
  return (
    <SheetBlurItem index={blurIndex}>
      <div
        className={cn(
          "flex items-center justify-between gap-3 rounded-lg border border-foreground/10 bg-background/60 px-3 py-2 text-xs",
          className,
        )}
        {...props}
      >
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono font-medium text-foreground">{value}</span>
      </div>
    </SheetBlurItem>
  );
}

export interface SheetCodeBlockProps extends React.HTMLAttributes<HTMLPreElement> {
  code: string;
  blurIndex?: number;
}

export function SheetCodeBlock({
  code,
  blurIndex = 0,
  className,
  ...props
}: SheetCodeBlockProps) {
  return (
    <SheetBlurItem index={blurIndex}>
      <pre
        className={cn(
          "overflow-x-auto rounded-xl border border-foreground/15 bg-background/90 p-3 font-mono text-[11px] leading-relaxed text-foreground",
          className,
        )}
        {...props}
      >
        <code>{code}</code>
      </pre>
    </SheetBlurItem>
  );
}

export interface SheetInsetProps extends React.HTMLAttributes<HTMLDivElement> {
  blurIndex?: number;
}

export function SheetInset({
  blurIndex = 0,
  className,
  children,
  ...props
}: SheetInsetProps) {
  return (
    <SheetBlurItem index={blurIndex}>
      <div
        className={cn(
          "rounded-lg border border-foreground/15 bg-background/80 px-3.5 py-2.5 text-xs",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </SheetBlurItem>
  );
}

export interface SheetEmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  blurIndex?: number;
}

export function SheetEmptyState({
  title,
  description,
  blurIndex = 0,
  className,
  children,
  ...props
}: SheetEmptyStateProps) {
  return (
    <SheetBlurItem index={blurIndex}>
      <div
        className={cn(
          "flex flex-col items-center justify-center rounded-xl border border-dashed border-foreground/20 bg-background/50 px-4 py-8 text-center",
          className,
        )}
        {...props}
      >
        <p className="text-sm font-medium text-foreground">{title}</p>
        {description ? (
          <p className="mt-1 max-w-xs text-xs text-muted-foreground">
            {description}
          </p>
        ) : null}
        {children ? <div className="mt-3">{children}</div> : null}
      </div>
    </SheetBlurItem>
  );
}

export interface SheetActionGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  stackOnMobile?: boolean;
}

export function SheetActionGroup({
  stackOnMobile = true,
  className,
  ...props
}: SheetActionGroupProps) {
  return (
    <div
      className={cn(
        "flex gap-2",
        stackOnMobile
          ? "flex-col-reverse sm:flex-row sm:items-center"
          : "flex-row items-center",
        className,
      )}
      {...props}
    />
  );
}

export function SheetFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-surface="footer"
      className={cn(
        "flex flex-col-reverse gap-2 px-5 py-4 sm:flex-row sm:justify-end sm:px-6",
        className,
      )}
      {...props}
    />
  );
}

export function SheetTitle({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseDialog.Title>) {
  return (
    <BaseDialog.Title
      className={cn(
        "pr-8 font-(family-name:--primitive-font-display) text-base font-semibold tracking-[-0.015em] text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function SheetDescription({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseDialog.Description>) {
  return (
    <BaseDialog.Description
      className={cn(
        "mt-1.5 text-[13px] leading-[1.55] text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}
