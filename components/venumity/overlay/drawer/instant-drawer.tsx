"use client";
import { useState } from "react";
import { ZapOff } from "lucide-react";
import { Button } from "../../actions/button";
import { Badge } from "../../data-display/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import {
  Drawer,
  DrawerInset,
  DrawerClose,
  DrawerTitle,
  DrawerHeader,
  DrawerFooter,
  DrawerTrigger,
  DrawerContent,
  DrawerSection,
  DrawerScrollBody,
  DrawerActionGroup,
  DrawerDescription,
} from "./index";

export default function InstantDrawerDemo() {
  const [disableAllMotion, setDisableAllMotion] = useState(false);

  return (
    <div className="flex w-full items-center justify-center p-5 md:p-10">
      <div className="flex w-full max-w-md flex-col gap-5 rounded-3xl border bg-sidebar p-5 shadow-lg">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="shiny" size="lg">
            <ZapOff className="size-3.5" />
            staggerBlur=false
          </Badge>
          <Badge
            size="lg"
            variant="outline"
            className="border-foreground/15 bg-background"
          >
            {disableAllMotion ? "animated=false" : "animated=true"}
          </Badge>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-lg font-semibold md:text-xl">Instant Drawer</h1>
          <p className="text-sm text-muted-foreground">
            Renders crisp technical content immediately with blur stagger disabled
            and optional zero-motion mode.
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-lg border border-foreground/15 bg-background px-4 py-3 text-sm">
          <div className="flex items-center gap-2.5">
            <Checkbox
              checked={disableAllMotion}
              onCheckedChange={(val) => setDisableAllMotion(Boolean(val))}
              className="size-4.5"
            />
            <span>Disable shell animation (animated=false)</span>
          </div>
          <Badge variant="outline">Sharp</Badge>
        </div>

        <Separator />

        <Drawer side="right" staggerBlur={false} animated={!disableAllMotion}>
          <DrawerTrigger asChild>
            <Button shimmer size="lg" leftIcon={<ZapOff />}>
              Open Instant Drawer
            </Button>
          </DrawerTrigger>

          <DrawerContent
            title="Surface & Motion Tokens"
            description="Immediate sharp rendering without staggered blur transitions."
          >
            <DrawerHeader className="pb-2">
              <DrawerTitle className="sr-only">
                Surface &amp; Motion Tokens
              </DrawerTitle>
              <DrawerDescription className="sr-only">
                Instant technical token reference
              </DrawerDescription>
            </DrawerHeader>

            <DrawerScrollBody className="space-y-2.5 border-y pt-3 pb-5">
              <DrawerSection label="Token Reference" blurIndex={0}>
                <div className="space-y-2.5">
                  <DrawerInset blurIndex={0} className="space-y-1">
                    <p className="font-mono text-xs font-semibold text-foreground">
                      Outer Glass Shell
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      rounded-2xl border bg-background/50 p-1 backdrop-blur-sm
                    </p>
                  </DrawerInset>
                  <DrawerInset blurIndex={1} className="space-y-1">
                    <p className="font-mono text-xs font-semibold text-foreground">
                      Inner Panel
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      rounded-xl border bg-sidebar p-4 sm:p-5
                      text-card-foreground
                    </p>
                  </DrawerInset>
                  <DrawerInset blurIndex={2} className="space-y-1">
                    <p className="font-mono text-xs font-semibold text-foreground">
                      Active Mode
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      staggerBlur=false · animated={String(!disableAllMotion)}
                    </p>
                  </DrawerInset>
                </div>
              </DrawerSection>
            </DrawerScrollBody>

            <DrawerFooter>
              <DrawerActionGroup className="w-full sm:w-auto">
                <DrawerClose asChild>
                  <Button type="button" variant="outline">
                    Close
                  </Button>
                </DrawerClose>
              </DrawerActionGroup>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </div>
    </div>
  );
}