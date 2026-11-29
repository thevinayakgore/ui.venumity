"use client";
import * as React from "react";
import { Button } from "../../actions/button";
import { Badge } from "../../data-display/badge";
import { SlidersHorizontal } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetActionGroup,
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

export default function ControlledSheetDemo() {
  const [open, setOpen] = React.useState(false);
  const [step, setStep] = React.useState(1);

  return (
    <div className="flex w-full items-center justify-center p-5 md:p-10">
      <div className="flex w-full max-w-md flex-col gap-5 rounded-3xl border bg-sidebar p-5 shadow-lg">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="shiny" size="lg">
            <SlidersHorizontal className="size-3.5" />
            Controlled
          </Badge>
          <span className="font-mono text-xs text-muted-foreground">
            open={String(open)}
          </span>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-lg font-semibold md:text-xl">Controlled Sheet</h1>
          <p className="text-sm text-muted-foreground">
            Drives open state externally with step progression inside the panel.
          </p>
        </div>

        <Separator />

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button shimmer size="lg" leftIcon={<SlidersHorizontal />}>
              Open Step {step}
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader className="border-b pb-4">
              <SheetTitle>Guided Setup</SheetTitle>
              <SheetDescription>
                Step through configuration stages using external state.
              </SheetDescription>
            </SheetHeader>
            <SheetScrollBody className="space-y-4">
              <SheetSection
                label="Progress"
                blurIndex={0}
                className="space-y-2"
              >
                <SheetMetaRow
                  label="Current Step"
                  value={`Step ${step} of 3`}
                  blurIndex={0}
                />
                <SheetMetaRow
                  label="Sheet State"
                  value={open ? "Mounted & Open" : "Closed"}
                  blurIndex={1}
                />
              </SheetSection>
            </SheetScrollBody>
            <SheetFooter className="border-t">
              <SheetActionGroup>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => (s > 1 ? s - 1 : 3))}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => (s < 3 ? s + 1 : 1))}
                >
                  Next Step
                </Button>
                <SheetClose asChild>
                  <Button shimmer type="button">
                    Finish
                  </Button>
                </SheetClose>
              </SheetActionGroup>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
