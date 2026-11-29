import {
  Dialog,
  DialogBlurItem,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogScrollBody,
  DialogTitle,
  DialogTrigger,
} from "./index";
import { Button } from "../../actions/button";

const CHANGELOG_ENTRIES = [
  {
    version: "v2.4.0",
    note: "Added staggered blur(10px) entrance across DialogHeader, DialogBody, and DialogBlurItem.",
  },
  {
    version: "v2.3.2",
    note: "Refined backdrop blur and outer/inner surface spacing for modal dialogs.",
  },
  {
    version: "v2.3.0",
    note: "Introduced scrollable and fullscreen content variants with focus management.",
  },
  {
    version: "v2.2.1",
    note: "Improved keyboard Escape handling and reduced-motion support.",
  },
  {
    version: "v2.2.0",
    note: "Added DialogConfirmation preset for standard and destructive workflows.",
  },
  {
    version: "v2.1.0",
    note: "Standardized asChild render delegation on triggers and close controls.",
  },
];

export default function ScrollableChangelogDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button shimmer size="lg" type="button">View Changelog</Button>
      </DialogTrigger>
      <DialogContent variant="scrollable">
        <DialogHeader blurIndex={0}>
          <DialogTitle>Release Changelog</DialogTitle>
          <DialogDescription>
            Scrollable body keeps actions anchored while browsing version
            history.
          </DialogDescription>
        </DialogHeader>
        <DialogScrollBody blurIndex={1} className="space-y-2.5 max-h-80">
          {CHANGELOG_ENTRIES.map((entry, idx) => (
            <DialogBlurItem
              index={idx}
              key={entry.version}
              className="rounded-lg border bg-muted/40 p-3 text-xs"
            >
              <p className="font-mono font-semibold text-foreground">
                {entry.version}
              </p>
              <p className="mt-1 text-muted-foreground">{entry.note}</p>
            </DialogBlurItem>
          ))}
        </DialogScrollBody>
        <DialogFooter blurIndex={2}>
          <DialogClose asChild>
            <Button type="button">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
