"use client";
import { useState } from "react";
import { Button } from "../../actions/button";
import { Badge } from "../../data-display/badge";
import {
  Drawer,
  DrawerClose,
  DrawerTitle,
  DrawerInset,
  DrawerHeader,
  DrawerFooter,
  DrawerTrigger,
  DrawerContent,
  DrawerSection,
  DrawerBlurItem,
  DrawerScrollBody,
  DrawerActionGroup,
  DrawerDescription,
} from "./index";

const OVERLAY_ROUTES = [
  { name: "Drawer", tag: "5 sides", count: 16 },
  { name: "Modal Dialog", tag: "Centered", count: 12 },
  { name: "Popover", tag: "Anchored", count: 8 },
];

const LAYOUT_ROUTES = [
  { name: "Card", tag: "Surface", count: 6 },
  { name: "Carousel", tag: "Snap track", count: 9 },
  { name: "Pagination", tag: "Controls", count: 7 },
];

export default function LeftDrawerDemo() {
  const [activeItem, setActiveItem] = useState("Drawer");

  return (
    <Drawer side="left">
      <DrawerTrigger asChild>
        <Button shimmer size="lg">
          Open Drawer
        </Button>
      </DrawerTrigger>

      <DrawerContent
        title="Workspace Navigation"
        description="Switch between overlay and layout component sections."
      >
        <DrawerHeader className="pb-2">
          <DrawerTitle className="sr-only">Workspace Navigation</DrawerTitle>
          <DrawerDescription className="sr-only">
            Select a route inside the left drawer
          </DrawerDescription>
        </DrawerHeader>

        <DrawerScrollBody className="space-y-4 border-y pt-3 pb-5">
          <DrawerSection label="Overlays" blurIndex={0} className="space-y-1.5">
            {OVERLAY_ROUTES.map((item, idx) => (
              <DrawerBlurItem key={item.name} index={idx}>
                <button
                  type="button"
                  onClick={() => setActiveItem(item.name)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm transition-colors ${
                    activeItem === item.name
                      ? "border-foreground bg-accent font-medium"
                      : "bg-muted/35 hover:bg-muted/60"
                  }`}
                >
                  <span>{item.name}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{item.tag}</Badge>
                    <span className="font-mono text-xs text-muted-foreground">
                      {item.count}
                    </span>
                  </div>
                </button>
              </DrawerBlurItem>
            ))}
          </DrawerSection>

          <DrawerSection label="Layouts" blurIndex={1} className="space-y-1.5">
            {LAYOUT_ROUTES.map((item, idx) => (
              <DrawerBlurItem key={item.name} index={idx + 3}>
                <button
                  type="button"
                  onClick={() => setActiveItem(item.name)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm transition-colors ${
                    activeItem === item.name
                      ? "border-foreground bg-accent font-medium"
                      : "bg-muted/35 hover:bg-muted/60"
                  }`}
                >
                  <span>{item.name}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{item.tag}</Badge>
                    <span className="font-mono text-xs text-muted-foreground">
                      {item.count}
                    </span>
                  </div>
                </button>
              </DrawerBlurItem>
            ))}
          </DrawerSection>

          <DrawerInset blurIndex={2} className="text-muted-foreground">
            Selected section :{" "}
            <span className="font-mono font-semibold text-foreground">
              {activeItem}
            </span>
          </DrawerInset>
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
  );
}
