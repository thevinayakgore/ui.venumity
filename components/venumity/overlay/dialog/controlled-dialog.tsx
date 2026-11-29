"use client";
import * as React from "react";
import { Button } from "../../actions/button";
import {
  Dialog,
  DialogBody,
  DialogTitle,
  DialogFooter,
  DialogHeader,
  DialogContent,
  DialogDescription,
} from "./index";

export default function ControlledStateDialog({
  onStatusChange,
}: {
  onStatusChange?: (status: string) => void;
}) {
  const [open, setOpen] = React.useState(false);

  function handleConfirm() {
    onStatusChange?.("Session verified via controlled dialog");
    setOpen(false);
  }

  return (
    <>
      <Button shimmer size="lg" type="button" onClick={() => setOpen(true)}>
        Open Controlled Modal
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader blurIndex={0}>
            <DialogTitle>Verify Session State</DialogTitle>
            <DialogDescription>
              Open state is controlled externally through React state.
            </DialogDescription>
          </DialogHeader>
          <DialogBody blurIndex={1} className="text-xs text-muted-foreground">
            Click confirm to record the verification status and close the
            modal programmatically.
          </DialogBody>
          <DialogFooter blurIndex={2}>
            <Button type="button" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleConfirm}>
              Confirm &amp; Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}