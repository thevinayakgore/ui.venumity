"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "../../actions/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogTitle,
  DialogHeader,
  DialogFooter,
  DialogTrigger,
  DialogContent,
  DialogDescription,
} from "./index";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "../../typography/label";

export default function ConsentGateDialog({
  onAccepted,
}: {
  onAccepted?: (message: string) => void;
}) {
  const [accepted, setAccepted] = React.useState(false);

  return (
    <Dialog
      onOpenChange={(isOpen) => {
        if (!isOpen) setAccepted(false);
      }}
    >
      <DialogTrigger asChild>
        <Button shimmer size="lg" type="button">
          Review Terms
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader blurIndex={0}>
          <DialogTitle>Workspace Guidelines</DialogTitle>
          <DialogDescription>
            Confirm agreement to continue with automated preview builds.
          </DialogDescription>
        </DialogHeader>
        <DialogBody blurIndex={1}>
          <div className="flex items-center gap-2.5">
            <Checkbox
              checked={accepted}
              id="workspace-preview-terms"
              className="size-5 mb-1.25"
              onCheckedChange={(checked) => setAccepted(checked === true)}
            />
            <Label
              htmlFor="workspace-preview-terms"
            >
              I agree to the workspace preview build terms.
            </Label>
          </div>
        </DialogBody>
        <DialogFooter blurIndex={2}>
          <DialogClose asChild>
            <Button type="button">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button
              type="button"
              disabled={!accepted}
              onClick={() => onAccepted?.("Accepted workspace terms")}
              className={cn(!accepted && "pointer-events-none opacity-40")}
            >
              Continue
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
