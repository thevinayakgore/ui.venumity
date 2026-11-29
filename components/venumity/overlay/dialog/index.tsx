"use client";
import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "motion/react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";

/* ─── Context & Motion Config ─────────────────────────────── */

export type DialogVariant =
  | "default"
  | "confirmation"
  | "form"
  | "fullscreen"
  | "scrollable";

type DialogContextValue = {
  animated: boolean;
  staggerBlur: boolean;
  reduceMotion: boolean;
};

const DialogContext = React.createContext<DialogContextValue>({
  animated: true,
  staggerBlur: true,
  reduceMotion: false,
});

export function useDialogContext() {
  return React.useContext(DialogContext);
}

const DIALOG_EASE = [0.23, 1, 0.32, 1] as const;

const outerShellTransition = {
  duration: 0.4,
  ease: DIALOG_EASE,
};

const innerPanelTransition = {
  duration: 0.6,
  delay: 0.08,
  ease: DIALOG_EASE,
};

function getStaggerItemProps(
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
      duration: 0.26,
      delay: 0.14 + index * 0.065,
      ease: DIALOG_EASE,
    },
  };
}

function hasDialogTitle(children: React.ReactNode): boolean {
  return React.Children.toArray(children).some((child) => {
    if (!React.isValidElement(child)) return false;
    if (child.type === DialogTitle || child.type === BaseDialog.Title) {
      return true;
    }
    return hasDialogTitle(
      (child.props as { children?: React.ReactNode }).children,
    );
  });
}

function adaptOpenChange(
  onOpenChange?: (open: boolean) => void,
): ((open: boolean, details: unknown) => void) | undefined {
  if (!onOpenChange) return undefined;
  return (open) => onOpenChange(open);
}

/* ─── 1. Dialog (Root) ──────────────────────────────────────── */

export interface DialogProps extends Omit<
  React.ComponentPropsWithoutRef<typeof BaseDialog.Root>,
  "onOpenChange"
> {
  onOpenChange?: (open: boolean) => void;
  /** Enables layered outer/inner motion and staggered blur(10px) reveal (default: true). */
  animated?: boolean;
  /** Enables sequential blur(10px) reveal on inner sections/items (default: true). */
  staggerBlur?: boolean;
}

export function Dialog({
  onOpenChange,
  modal = true,
  animated = true,
  staggerBlur = true,
  children,
  ...props
}: DialogProps) {
  const prefersReduced = useReducedMotion();
  const value = React.useMemo<DialogContextValue>(
    () => ({
      animated,
      staggerBlur: animated && staggerBlur,
      reduceMotion: Boolean(prefersReduced),
    }),
    [animated, staggerBlur, prefersReduced],
  );

  return (
    <DialogContext.Provider value={value}>
      <BaseDialog.Root
        modal={modal}
        onOpenChange={adaptOpenChange(onOpenChange)}
        {...props}
      >
        {children}
      </BaseDialog.Root>
    </DialogContext.Provider>
  );
}

/* ─── 2. DialogTrigger ──────────────────────────────────────── */

export interface DialogTriggerProps extends React.ComponentPropsWithoutRef<
  typeof BaseDialog.Trigger
> {
  asChild?: boolean;
}

export function DialogTrigger({
  asChild = false,
  children,
  ...props
}: DialogTriggerProps) {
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

/* ─── 3. DialogClose ────────────────────────────────────────── */

export interface DialogCloseProps extends React.ComponentPropsWithoutRef<
  typeof BaseDialog.Close
> {
  asChild?: boolean;
}

export function DialogClose({
  asChild = false,
  children,
  ...props
}: DialogCloseProps) {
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

/* ─── 4. DialogOverlay ──────────────────────────────────────── */

export type DialogOverlayProps = React.ComponentPropsWithoutRef<
  typeof BaseDialog.Backdrop
>;

export function DialogOverlay({ className, ...props }: DialogOverlayProps) {
  return (
    <BaseDialog.Backdrop
      className={cn(
        "fixed inset-0 z-40 bg-background/10 backdrop-blur-[2px]",
        "transition-opacity duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
        "data-starting-style:opacity-0 data-ending-style:opacity-0",
        "motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

/* ─── 5. DialogContent ──────────────────────────────────────── */

export interface DialogContentProps extends React.ComponentPropsWithoutRef<
  typeof BaseDialog.Popup
> {
  variant?: DialogVariant;
  showClose?: boolean;
  container?: React.ComponentPropsWithoutRef<
    typeof BaseDialog.Portal
  >["container"];
  accessibilityTitle?: string;
  /** Overrides root `animated` setting for this dialog content. */
  animated?: boolean;
  /** Overrides root `staggerBlur` setting for this dialog content. */
  staggerBlur?: boolean;
}

const contentVariants: Record<DialogVariant, string> = {
  default: "w-[calc(100vw-2rem)] max-w-md",
  confirmation: "w-[calc(100vw-2rem)] max-w-sm",
  form: "w-[calc(100vw-2rem)] max-w-lg",
  fullscreen: "flex min-h-[50dvh] max-h-[85dvh] min-w-lg max-w-[95%] max-w-none flex-col",
  scrollable:
    "flex max-h-[min(88vh,720px)] w-[calc(100vw-2rem)] max-w-lg flex-col",
};

export function DialogContent({
  className,
  children,
  variant = "default",
  showClose = true,
  container,
  accessibilityTitle = "Dialog",
  animated: animatedProp,
  staggerBlur: staggerBlurProp,
  ...props
}: DialogContentProps) {
  const ctx = useDialogContext();
  const animated = animatedProp ?? ctx.animated;
  const staggerBlur = animated && (staggerBlurProp ?? ctx.staggerBlur);
  const reduceMotion = ctx.reduceMotion;

  const isFullscreen = variant === "fullscreen";
  const isScrollable = variant === "scrollable";
  const hasProvidedTitle = hasDialogTitle(children);

  const mergedCtx = React.useMemo<DialogContextValue>(
    () => ({
      animated,
      staggerBlur,
      reduceMotion,
    }),
    [animated, staggerBlur, reduceMotion],
  );

  return (
    <BaseDialog.Portal container={container}>
      <DialogOverlay />
      <BaseDialog.Viewport
        className={cn(
          "fixed inset-0 z-50 flex items-center justify-center p-4 outline-none",
          isFullscreen && "sm:p-6",
        )}
      >
        <BaseDialog.Popup
          className={cn(
            "relative outline-none",
            contentVariants[variant],
            isScrollable && "min-h-0 overflow-hidden",
            className,
          )}
          {...props}
        >
          {hasProvidedTitle ? null : (
            <BaseDialog.Title className="sr-only">
              {accessibilityTitle}
            </BaseDialog.Title>
          )}

          <DialogContext.Provider value={mergedCtx}>
            <motion.div
              data-slot="dialog-outer-shell"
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
                "relative rounded-2xl bg-foreground/5 p-2 backdrop-blur-sm border border-border shadow-xl",
                (isFullscreen || isScrollable) &&
                  "flex max-h-[inherit] min-h-0 flex-1 flex-col",
              )}
            >
              <motion.div
                data-slot="dialog-inner-panel"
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
                  "relative rounded-xl border bg-background p-5 text-card-foreground shadow-lg",
                  (isFullscreen || isScrollable) &&
                    "flex min-h-0 flex-1 flex-col overflow-hidden",
                )}
              >
                {children}

                {showClose ? (
                  <BaseDialog.Close
                    aria-label="Close"
                    className={cn(
                      "absolute top-3.5 right-3.5 z-10 inline-flex size-8 items-center justify-center rounded-lg",
                      "border border-transparent text-muted-foreground transition-colors",
                      "hover:border-border hover:bg-muted hover:text-foreground",
                      "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    )}
                  >
                    <X className="size-4" />
                  </BaseDialog.Close>
                ) : null}
              </motion.div>
            </motion.div>
          </DialogContext.Provider>
        </BaseDialog.Popup>
      </BaseDialog.Viewport>
    </BaseDialog.Portal>
  );
}

/* ─── 6. DialogHeader ───────────────────────────────────────── */

export interface DialogHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  blurIndex?: number;
}

export function DialogHeader({
  className,
  blurIndex = 0,
  children,
  ...props
}: DialogHeaderProps) {
  const { staggerBlur, reduceMotion } = useDialogContext();
  const motionProps = getStaggerItemProps(blurIndex, staggerBlur, reduceMotion);

  return (
    <motion.div
      data-slot="dialog-header"
      className={cn("pb-3", className)}
      {...motionProps}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}

/* ─── 7. DialogBody ─────────────────────────────────────────── */

export interface DialogBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  blurIndex?: number;
}

export function DialogBody({
  className,
  blurIndex = 1,
  children,
  ...props
}: DialogBodyProps) {
  const { staggerBlur, reduceMotion } = useDialogContext();
  const motionProps = getStaggerItemProps(blurIndex, staggerBlur, reduceMotion);

  return (
    <motion.div
      data-slot="dialog-body"
      className={cn("py-2", className)}
      {...motionProps}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}

/* ─── 8. DialogScrollBody ───────────────────────────────────── */

export interface DialogScrollBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  blurIndex?: number;
}

export function DialogScrollBody({
  className,
  blurIndex = 1,
  children,
  ...props
}: DialogScrollBodyProps) {
  const { staggerBlur, reduceMotion } = useDialogContext();
  const motionProps = getStaggerItemProps(blurIndex, staggerBlur, reduceMotion);

  return (
    <motion.div
      data-slot="dialog-scroll-body"
      className={cn(
        "my-2 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1",
        className,
      )}
      {...motionProps}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}

/* ─── 9. DialogFooter ───────────────────────────────────────── */

export interface DialogFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  blurIndex?: number;
}

export function DialogFooter({
  className,
  blurIndex = 2,
  children,
  ...props
}: DialogFooterProps) {
  const { staggerBlur, reduceMotion } = useDialogContext();
  const motionProps = getStaggerItemProps(blurIndex, staggerBlur, reduceMotion);

  return (
    <motion.div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 pt-4 sm:flex-row sm:justify-end",
        className,
      )}
      {...motionProps}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}

/* ─── 10. DialogTitle ───────────────────────────────────────── */

export function DialogTitle({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseDialog.Title>) {
  return (
    <BaseDialog.Title
      className={cn(
        "pr-8 text-base font-medium text-foreground sm:text-lg",
        className,
      )}
      {...props}
    />
  );
}

/* ─── 11. DialogDescription ─────────────────────────────────── */

export function DialogDescription({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof BaseDialog.Description>) {
  return (
    <BaseDialog.Description
      className={cn(
        "mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm",
        className,
      )}
      {...props}
    />
  );
}

/* ─── 12. DialogBlurItem (for one-by-one inner content) ─────── */

export interface DialogBlurItemProps extends React.HTMLAttributes<HTMLDivElement> {
  index?: number;
}

export function DialogBlurItem({
  index = 0,
  className,
  children,
  ...props
}: DialogBlurItemProps) {
  const { staggerBlur, reduceMotion } = useDialogContext();
  const motionProps = getStaggerItemProps(index, staggerBlur, reduceMotion);

  return (
    <motion.div
      data-slot="dialog-blur-item"
      className={cn(className)}
      {...motionProps}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}
