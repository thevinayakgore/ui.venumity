"use client";
import * as React from "react";
import { Button } from "../../actions/button";
import { Check, Copy, Eye } from "lucide-react";
import { Badge } from "../../data-display/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetActionGroup,
  SheetBlurItem,
  SheetClose,
  SheetCodeBlock,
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

export default function RightSheetDemo() {
  const [glassFrame, setGlassFrame] = React.useState(true);
  const [staggerOn, setStaggerOn] = React.useState(true);
  const [copied, setCopied] = React.useState(false);

  const code = `<Sheet>\n  <SheetTrigger asChild>\n    <Button>Inspect</Button>\n  </SheetTrigger>\n  <SheetContent side="right" staggerBlur={${staggerOn}} />\n</Sheet>`;

  function handleCopy() {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="flex w-full items-center justify-center p-5 md:p-10">
      <div className="flex w-full max-w-md flex-col gap-5 rounded-3xl border bg-sidebar p-5 shadow-lg">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="shiny" size="lg">
            <Eye className="size-3.5" />
            side=&quot;right&quot;
          </Badge>
          <span className="font-mono text-xs text-muted-foreground">
            Inspector
          </span>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-lg font-semibold md:text-xl">Right Sheet</h1>
          <p className="text-sm text-muted-foreground">
            Right-edge inspector panel with live surface toggles and code block
            export.
          </p>
        </div>

        <Separator />

        <Sheet>
          <SheetTrigger asChild>
            <Button
              shimmer
              size="lg"
              leftIcon={<Eye />}
            >
              Inspect
            </Button>
          </SheetTrigger>
          <SheetContent side="right" staggerBlur={staggerOn}>
            <SheetHeader className="border-b pb-4">
              <SheetTitle>Surface Inspector</SheetTitle>
              <SheetDescription>
                Toggle blur stagger and inspect sheet markup.
              </SheetDescription>
            </SheetHeader>
            <SheetScrollBody className="space-y-4">
              <SheetSection label="Options" blurIndex={0} className="space-y-2">
                <SheetBlurItem index={0}>
                  <div className="flex items-center justify-between rounded-lg border p-3 text-sm">
                    <span>Translucent outer shell</span>
                    <Checkbox
                      checked={glassFrame}
                      onCheckedChange={(v) => setGlassFrame(Boolean(v))}
                    />
                  </div>
                </SheetBlurItem>
                <SheetBlurItem index={1}>
                  <div className="flex items-center justify-between rounded-lg border p-3 text-sm">
                    <span>Staggered blur entrance</span>
                    <Checkbox
                      checked={staggerOn}
                      onCheckedChange={(v) => setStaggerOn(Boolean(v))}
                    />
                  </div>
                </SheetBlurItem>
              </SheetSection>
              <SheetMetaRow
                label="Shell / Blur"
                value={`${glassFrame ? "Glass" : "Solid"} · ${staggerOn ? "Blur" : "Flat"}`}
                blurIndex={2}
              />
              <SheetSection label="Usage" blurIndex={3}>
                <SheetCodeBlock code={code} blurIndex={3} />
              </SheetSection>
            </SheetScrollBody>
            <SheetFooter className="border-t">
              <SheetActionGroup>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCopy}
                  leftIcon={
                    copied ? (
                      <Check className="size-3.5" />
                    ) : (
                      <Copy className="size-3.5" />
                    )
                  }
                >
                  {copied ? "Copied" : "Copy"}
                </Button>
                <SheetClose asChild>
                  <Button type="button">Close</Button>
                </SheetClose>
              </SheetActionGroup>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}