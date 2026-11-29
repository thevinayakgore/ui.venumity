import { Rocket } from "lucide-react";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "./index";
import { Button } from "../../actions/button";

export default function ConfirmationDialog({
  onConfirmed,
}: {
  onConfirmed?: (message: string) => void;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" size="lg" shimmer>
          Deploy v2.4.0
        </Button>
      </DialogTrigger>

      <DialogContent
        variant="confirmation"
        showClose={false}
        accessibilityTitle="Deploy release v2.4.0?"
      >
        <DialogBody blurIndex={0} className="pt-2 text-center">
          <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl border border-border bg-muted text-foreground">
            <Rocket className="size-5" />
          </div>
          <DialogTitle className="pr-0 text-center">
            Deploy release v2.4.0?
          </DialogTitle>
          <DialogDescription className="mx-auto mt-1.5 max-w-[32ch] text-center">
            Publishes updated primitives and registry manifests to the
            production channel.
          </DialogDescription>
        </DialogBody>

        <DialogFooter
          blurIndex={1}
          className="grid grid-cols-2 gap-2 sm:flex sm:justify-center"
        >
          <DialogClose asChild>
            <Button size="lg" type="button" variant="outline">
              Cancel
            </Button>
          </DialogClose>
          <DialogClose asChild>
            <Button
              size="lg"
              type="button"
              shimmer
              onClick={() => onConfirmed?.("Deployed release v2.4.0")}
            >
              Deploy Now
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
