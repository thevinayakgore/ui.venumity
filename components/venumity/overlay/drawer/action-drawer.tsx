"use client";
import { useState } from "react";
import { Button } from "../../actions/button";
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

export default function ActionDrawerDemo() {
  const [lastAction, setLastAction] = useState("No action triggered");

  return (
    <Drawer side="bottom">
      <DrawerTrigger asChild>
        <Button shimmer size="lg">
          Open Drawer
        </Button>
      </DrawerTrigger>

      <DrawerContent
        title="Primitive Actions"
        description="Choose an operation to run on the selected component."
        showHandle={false}
      >
        <DrawerHeader className="pb-2">
          <DrawerTitle className="sr-only">Primitive Actions</DrawerTitle>
          <DrawerDescription className="sr-only">
            Stacked quick actions inside bottom sheet
          </DrawerDescription>
        </DrawerHeader>

        <DrawerScrollBody className="space-y-3 border-y pt-3 pb-5">
          <DrawerSection label="Available Operations" blurIndex={0}>
            <DrawerActionGroup className="flex-col sm:flex-col">
              <DrawerClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setLastAction("Duplicated component variant")}
                >
                  Duplicate Variant
                </Button>
              </DrawerClose>
              <DrawerClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setLastAction("Regenerated preview snapshot")}
                >
                  Regenerate Preview Snapshot
                </Button>
              </DrawerClose>
              <DrawerClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setLastAction("Synced registry JSON index")}
                >
                  Sync Registry Metadata
                </Button>
              </DrawerClose>
            </DrawerActionGroup>
          </DrawerSection>

          <DrawerInset
            blurIndex={1}
            className="font-mono text-xs text-muted-foreground"
          >
            Previous action : {lastAction}
          </DrawerInset>
        </DrawerScrollBody>

        <DrawerFooter>
          <DrawerActionGroup className="w-full sm:w-auto">
            <DrawerClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DrawerClose>
          </DrawerActionGroup>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
