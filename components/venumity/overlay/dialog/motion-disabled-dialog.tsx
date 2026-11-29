import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./index";
import { Button } from "../../actions/button";

const SHORTCUTS = [
  { action: "Command Palette", keys: "⌘ K" },
  { action: "Search Components", keys: "/" },
  { action: "Toggle Theme", keys: "⇧ D" },
];

export default function MotionDisabledDialog() {
  return (
    <Dialog animated={false}>
      <DialogTrigger asChild>
        <Button type="button" size="lg" shimmer>Keyboard Shortcuts</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Keyboard Shortcuts</DialogTitle>
          <DialogDescription>
            Rendered with animated=false for instant, zero-motion display.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-2">
          {SHORTCUTS.map((item) => (
            <div
              key={item.action}
              className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2 text-xs"
            >
              <span className="font-medium text-foreground">{item.action}</span>
              <kbd className="rounded border bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                {item.keys}
              </kbd>
            </div>
          ))}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button">Done</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}