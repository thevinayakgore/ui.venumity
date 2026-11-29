"use client";
import * as React from "react";
import { KeyRound } from "lucide-react";
import { Button } from "../../actions/button";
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

export default function NestedDialogFlow({
  onRevoked,
}: {
  onRevoked?: (message: string) => void;
}) {
  const [revokeOpen, setRevokeOpen] = React.useState(false);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button shimmer size="lg" type="button">
          Manage API Keys
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader blurIndex={0}>
          <DialogTitle>Environment Token</DialogTitle>
          <DialogDescription>
            Inspect or revoke the active production token for this project.
          </DialogDescription>
        </DialogHeader>
        <DialogBody blurIndex={1} className="text-xs text-muted-foreground">
          Active token:{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
            vk_live_••••9a2f
          </code>
        </DialogBody>
        <DialogFooter blurIndex={2}>
          <Dialog open={revokeOpen} onOpenChange={setRevokeOpen}>
            <DialogTrigger asChild>
              <Button
                shimmer
                size="lg"
                type="button"
                animation="scale"
                variant="destructive"
              >
                Revoke Token
              </Button>
            </DialogTrigger>
            <DialogContent
              variant="confirmation"
              showClose={false}
              accessibilityTitle="Revoke active token?"
            >
              <DialogBody blurIndex={0} className="pt-2 text-center">
                <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl border border-destructive/30 bg-destructive/10 text-destructive">
                  <KeyRound className="size-5" />
                </div>
                <DialogTitle className="pr-0 text-center">
                  Revoke active token?
                </DialogTitle>
                <DialogDescription className="mx-auto mt-1.5 max-w-[32ch] text-center">
                  Any service using vk_live_••••9a2f will be disconnected
                  immediately.
                </DialogDescription>
              </DialogBody>
              <DialogFooter
                blurIndex={1}
                className="grid grid-cols-2 gap-2 sm:flex sm:justify-center"
              >
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Keep Token
                  </Button>
                </DialogClose>
                <Button
                  shimmer
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    onRevoked?.("Revoked token vk_live_••••9a2f");
                    setRevokeOpen(false);
                  }}
                >
                  Revoke
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <DialogClose asChild>
            <Button size="lg" type="button" animation="scale" variant="outline">
              Done
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
