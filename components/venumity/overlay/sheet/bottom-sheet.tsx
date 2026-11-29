"use client";
import * as React from "react";
import { Zap } from "lucide-react";
import { Button } from "../../actions/button";
import { Badge } from "../../data-display/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetActionGroup,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetInset,
  SheetScrollBody,
  SheetSection,
  SheetTitle,
  SheetTrigger,
} from "./index";

export default function BottomSheetDemo() {
  const [lastCmd, setLastCmd] = React.useState("Idle");

  return (
    <div className="flex w-full items-center justify-center p-5 md:p-10">
      <div className="flex w-full max-w-md flex-col gap-5 rounded-3xl border bg-sidebar p-5 shadow-lg">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="shiny" size="lg">
            <Zap className="size-3.5" />
            side=&quot;bottom&quot;
          </Badge>
          <span className="font-mono text-xs text-muted-foreground">
            {lastCmd}
          </span>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-lg font-semibold md:text-xl">Bottom Sheet</h1>
          <p className="text-sm text-muted-foreground">
            Anchored along the bottom viewport edge for quick actions and
            confirmations.
          </p>
        </div>

        <Separator />

        <Sheet>
          <SheetTrigger asChild>
            <Button shimmer size="lg" leftIcon={<Zap />}>
              Actions
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom">
            <SheetHeader className="border-b pb-4">
              <SheetTitle>Quick Actions</SheetTitle>
              <SheetDescription>
                Run a quick operation and inspect the result.
              </SheetDescription>
            </SheetHeader>
            <SheetScrollBody className="space-y-3">
              <SheetSection label="Operations" blurIndex={0}>
                <SheetActionGroup className="flex-col sm:flex-row">
                  <SheetClose asChild>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setLastCmd("Snapshot created")}
                    >
                      Create Snapshot
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setLastCmd("Cache purged")}
                    >
                      Purge Cache
                    </Button>
                  </SheetClose>
                </SheetActionGroup>
              </SheetSection>
              <SheetInset
                blurIndex={1}
                className="font-mono text-xs text-muted-foreground"
              >
                Status: <span className="text-foreground">{lastCmd}</span>
              </SheetInset>
            </SheetScrollBody>
            <SheetFooter className="border-t">
              <SheetClose asChild>
                <Button type="button" variant="outline">
                  Dismiss
                </Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
