"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";
import { Button } from "../../actions/button";
import {
  Dialog,
  DialogBlurItem,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogScrollBody,
  DialogTitle,
  DialogTrigger,
} from "./index";

const PIPELINE_CHECKS = [
  {
    id: "chk-1",
    stage: "Typecheck & Lint",
    detail: "Zero TypeScript or ESLint errors across primitives and demos.",
    status: "Passed",
  },
  {
    id: "chk-2",
    stage: "Registry & Thumbnails",
    detail: "All 12 dialog variants synced with metadata and preview assets.",
    status: "Passed",
  },
  {
    id: "chk-3",
    stage: "Backdrop & Blur Motion",
    detail:
      "Outer shell, inner panel, and staggered blur(10px) reveal verified.",
    status: "Ready",
  },
  {
    id: "chk-4",
    stage: "Keyboard & Focus Trap",
    detail: "Escape dismissal, focus return, and reduced-motion guards active.",
    status: "Verified",
  },
];

export default function MixedDialogControlCenterDemo() {
  const [open, setOpen] = React.useState(false);
  const [abortOpen, setAbortOpen] = React.useState(false);
  const [animated, setAnimated] = React.useState(true);
  const [verified, setVerified] = React.useState(false);
  const [staggerBlur, setStaggerBlur] = React.useState(true);
  const [releaseVersion, setReleaseVersion] = React.useState("v2.4.0");
  const [releaseChannel, setReleaseChannel] = React.useState("production");
  const [lastEvent, setLastEvent] = React.useState(
    "Standby — no release action taken",
  );

  function handleSaveDraft(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLastEvent(`Saved ${releaseVersion} (${releaseChannel}) release config`);
    setOpen(false);
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-5 p-5 md:p-10">
      <header className="flex flex-wrap items-center justify-between gap-5 border-b pb-5 w-full">
        <div>
          <h2 className="text-lg font-medium md:text-xl">
            Release Control Center
          </h2>
          <p className="text-sm text-muted-foreground">
            Combines form inputs, scrollable checks, motion toggles, and a
            nested destructive confirmation.
          </p>
        </div>
        <span className="rounded-md border bg-muted/50 px-2.5 py-1 font-mono text-[11px] text-foreground tabular-nums">
          {releaseVersion} · {releaseChannel}
        </span>
      </header>

      <div className="flex flex-wrap items-center gap-5 rounded-lg border bg-muted/30 p-3 text-sm">
        <label className="flex cursor-pointer items-center gap-2 text-foreground">
          <input
            type="checkbox"
            checked={animated}
            onChange={(e) => {
              const next = e.target.checked;
              setAnimated(next);
              if (!next) setStaggerBlur(false);
            }}
            className="size-4 rounded border"
          />
          <span>Animated shells</span>
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-foreground">
          <input
            type="checkbox"
            checked={staggerBlur}
            disabled={!animated}
            onChange={(e) => setStaggerBlur(e.target.checked)}
            className="size-4 rounded border disabled:opacity-40"
          />
          <span>Stagger blur(10px)</span>
        </label>

        <span className="truncate text-xs text-muted-foreground">
          {lastEvent}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <Dialog
          open={open}
          onOpenChange={(nextOpen) => {
            setOpen(nextOpen);
            if (!nextOpen) {
              setVerified(false);
              setAbortOpen(false);
            }
          }}
          animated={animated}
          staggerBlur={staggerBlur}
        >
          <DialogTrigger asChild>
            <Button
              type="button"
              size="lg"
              shimmer
              animation="ripple"
              className="shadow-lg"
            >
              Configure &amp; Ship Release
            </Button>
          </DialogTrigger>

          <DialogContent variant="scrollable" className="max-w-xl">
            <DialogHeader blurIndex={0}>
              <DialogTitle>Ship {releaseVersion} Release</DialogTitle>
              <DialogDescription>
                Review pre-flight checks, edit release metadata, and confirm
                rollout.
              </DialogDescription>
            </DialogHeader>

            <form
              onSubmit={handleSaveDraft}
              className="flex min-h-0 flex-1 flex-col"
            >
              <DialogScrollBody blurIndex={1} className="space-y-4 p-1">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <DialogBlurItem index={1} className="flex flex-col gap-1.5">
                    <label
                      htmlFor="mixed-release-version"
                      className="text-xs font-medium text-foreground"
                    >
                      Version Tag
                    </label>
                    <input
                      id="mixed-release-version"
                      value={releaseVersion}
                      onChange={(e) => setReleaseVersion(e.target.value)}
                      className="h-9 rounded-lg border bg-muted/40 px-3 font-mono text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </DialogBlurItem>

                  <DialogBlurItem index={2} className="flex flex-col gap-1.5">
                    <label
                      htmlFor="mixed-release-channel"
                      className="text-xs font-medium text-foreground"
                    >
                      Target Channel
                    </label>
                    <input
                      id="mixed-release-channel"
                      value={releaseChannel}
                      onChange={(e) => setReleaseChannel(e.target.value)}
                      className="h-9 rounded-lg border bg-muted/40 px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </DialogBlurItem>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-semibold text-muted-foreground uppercase">
                    Pre-flight Checks
                  </p>
                  {PIPELINE_CHECKS.map((item, idx) => (
                    <DialogBlurItem
                      key={item.id}
                      index={idx + 3}
                      className="flex items-start justify-between gap-3 rounded-lg border bg-muted/35 p-2.5 text-xs"
                    >
                      <div>
                        <p className="font-medium text-foreground">
                          {item.stage}
                        </p>
                        <p className="mt-0.5 text-muted-foreground">
                          {item.detail}
                        </p>
                      </div>
                      <span className="shrink-0 rounded border bg-background px-2 py-0.5 font-mono text-[10px] text-foreground">
                        {item.status}
                      </span>
                    </DialogBlurItem>
                  ))}
                </div>

                <DialogBlurItem
                  index={7}
                  className="rounded-lg border bg-muted/25 p-3"
                >
                  <label className="flex cursor-pointer items-center gap-2.5 text-xs text-foreground">
                    <input
                      type="checkbox"
                      checked={verified}
                      onChange={(e) => setVerified(e.target.checked)}
                      className="size-4 rounded border"
                    />
                    <span>
                      I have verified the build artifacts for {releaseVersion}{" "}
                      on <span className="font-mono">{releaseChannel}</span>.
                    </span>
                  </label>
                </DialogBlurItem>
              </DialogScrollBody>

              <DialogFooter
                blurIndex={8}
                className="justify-between sm:justify-between"
              >
                <Dialog
                  open={abortOpen}
                  onOpenChange={setAbortOpen}
                  animated={animated}
                  staggerBlur={staggerBlur}
                >
                  <DialogTrigger asChild>
                    <Button
                      shimmer
                      size="lg"
                      type="button"
                      variant="destructive"
                    >
                      Abort Rollout
                    </Button>
                  </DialogTrigger>
                  <DialogContent
                    variant="confirmation"
                    showClose={false}
                    accessibilityTitle={`Abort ${releaseVersion} rollout?`}
                  >
                    <DialogBody blurIndex={0} className="pt-2 text-center">
                      <div className="mx-auto mb-3 flex size-15 items-center justify-center rounded-xl border border-destructive/30 bg-destructive/10 text-destructive">
                        <AlertTriangle className="size-5" />
                      </div>
                      <DialogTitle className="pr-0 text-center">
                        Abort {releaseVersion} rollout?
                      </DialogTitle>
                      <DialogDescription className="mx-auto mt-1.5 max-w-[32ch] text-center">
                        Cancels the queued deployment and discards pending
                        release notes.
                      </DialogDescription>
                    </DialogBody>
                    <DialogFooter
                      blurIndex={1}
                      className="grid grid-cols-2 gap-2 sm:flex sm:justify-center"
                    >
                      <DialogClose asChild>
                        <Button type="button" variant="outline">
                          Keep Draft
                        </Button>
                      </DialogClose>
                      <Button
                        shimmer
                        type="button"
                        variant="destructive"
                        onClick={() => {
                          setLastEvent(`Aborted ${releaseVersion} rollout`);
                          setAbortOpen(false);
                          setOpen(false);
                        }}
                      >
                        Abort Rollout
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                  <DialogClose asChild>
                    <Button size="lg" type="button" variant="outline">
                      Cancel
                    </Button>
                  </DialogClose>
                  <Button
                    shimmer
                    size="lg"
                    type="submit"
                    disabled={!verified}
                    className={cn(
                      !verified && "pointer-events-none opacity-40",
                    )}
                  >
                    Save &amp; Queue
                  </Button>
                </div>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
