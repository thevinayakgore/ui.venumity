"use client";
import * as React from "react";
import { Pin } from "lucide-react";
import { Button } from "../../actions/button";
import { Badge } from "../../data-display/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetMetaRow,
  SheetScrollBody,
  SheetSection,
  SheetTitle,
  SheetTrigger,
} from "./index";

export default function PersistentSheetDemo() {
  const [draft, setDraft] = React.useState(
    "Keep spacing consistent and lock outside clicks during edits.",
  );

  return (
    <div className="flex w-full items-center justify-center p-5 md:p-10">
      <div className="flex w-full max-w-md flex-col gap-5 rounded-3xl border bg-sidebar p-5 shadow-lg">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="shiny" size="lg">
            <Pin className="size-3.5" />
            persistent=true
          </Badge>
          <span className="font-mono text-xs text-muted-foreground">
            {draft.length} chars
          </span>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-lg font-semibold md:text-xl">Persistent Sheet</h1>
          <p className="text-sm text-muted-foreground">
            Disables pointer dismissal on the backdrop so active drafts stay
            open until closed.
          </p>
        </div>

        <Separator />

        <Sheet persistent>
          <SheetTrigger asChild>
            <Button shimmer size="lg" leftIcon={<Pin className="size-4" />}>
              Pin panel
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader className="border-b pb-4">
              <SheetTitle>Pinned Notes</SheetTitle>
              <SheetDescription>
                Outside clicks will not close this sheet. Use Close or Escape.
              </SheetDescription>
            </SheetHeader>
            <SheetScrollBody className="space-y-4">
              <SheetSection label="Draft" blurIndex={0}>
                <textarea
                  rows={5}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="w-full rounded-xl border bg-background/80 p-3 text-xs leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </SheetSection>
              <SheetMetaRow
                label="Length"
                value={`${draft.length} chars`}
                blurIndex={1}
              />
            </SheetScrollBody>
            <SheetFooter className="border-t">
              <SheetClose asChild>
                <Button shimmer type="button">
                  Unpin &amp; Close
                </Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}