import { Trash2 } from "lucide-react";
import { Button } from "../../actions/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogContent,
  DialogDescription,
} from "./index";

export default function DestructiveDialog({
  onDeleted,
}: {
  onDeleted?: (message: string) => void;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button shimmer size="lg" type="button" variant="destructive">
          Purge Snapshot
        </Button>
      </DialogTrigger>

      <DialogContent
        variant="confirmation"
        showClose={false}
        accessibilityTitle="Permanently purge snapshot?"
      >
        <DialogBody blurIndex={0} className="pt-2 text-center">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-xl border border-destructive/30 bg-destructive/10 text-destructive">
            <Trash2 className="size-5" />
          </div>
          <DialogTitle className="pr-0 text-center">
            Permanently purge snapshot ?
          </DialogTitle>
          <DialogDescription className="mx-auto mt-1.5 max-w-[32ch] text-center">
            This removes archived build artifacts and cannot be undone.
          </DialogDescription>
        </DialogBody>

        <DialogFooter
          blurIndex={1}
          className="grid grid-cols-2 gap-2 sm:flex sm:justify-center"
        >
          <DialogClose asChild>
            <Button size="lg" type="button" variant="outline">
              Keep Snapshot
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button
              shimmer
              size="lg"
              type="button"
              variant="destructive"
              onClick={() => onDeleted?.("Purged build snapshot")}
            >
              Purge Snapshot
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
