"use client";
import { useState } from "react";
import { Button } from "../../actions/button";
import { Badge } from "../../data-display/badge";
import {
  Drawer,
  DrawerClose,
  DrawerTitle,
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

const LOG_ENTRIES = [
  {
    id: "1",
    time: "19:42:08",
    level: "INFO",
    text: "Generated public/agent-index.json manifest",
  },
  {
    id: "2",
    time: "19:42:11",
    level: "INFO",
    text: "Validated strict TypeScript types across 31 primitives",
  },
  {
    id: "3",
    time: "19:42:14",
    level: "INFO",
    text: "Compiled 77 static and dynamic Next.js routes",
  },
  {
    id: "4",
    time: "19:42:17",
    level: "WARN",
    text: "Large data table chunk detected (24.8 kB gzipped)",
  },
  {
    id: "5",
    time: "19:42:19",
    level: "OK",
    text: "Verified fullscreen bounds and focus trap behavior",
  },
  {
    id: "6",
    time: "19:42:21",
    level: "INFO",
    text: "Uploaded SHA-256 build checksums to edge slot",
  },
  {
    id: "7",
    time: "19:42:23",
    level: "OK",
    text: "Revalidated ISR routes for /overlay/drawer",
  },
  {
    id: "8",
    time: "19:42:25",
    level: "OK",
    text: "Health check passed across all edge regions",
  },
];

export default function ScrollableDrawerDemo() {
  const [filter, setFilter] = useState<"ALL" | "INFO" | "OK" | "WARN">("ALL");

  const visibleEntries =
    filter === "ALL"
      ? LOG_ENTRIES
      : LOG_ENTRIES.filter((entry) => entry.level === filter);

  return (
    <Drawer side="right">
      <DrawerTrigger asChild>
        <Button shimmer size="lg">
          Open Drawer
        </Button>
      </DrawerTrigger>

      <DrawerContent
        title="Build Output (#148)"
        description="Filter and scroll through production compilation logs."
      >
        <DrawerHeader className="pb-2">
          <DrawerTitle className="sr-only">Build Output (#148)</DrawerTitle>
          <DrawerDescription className="sr-only">
            Filterable build console entries
          </DrawerDescription>

          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "INFO", "OK", "WARN"] as const).map((level) => (
              <Button
                key={level}
                size="sm"
                onClick={() => setFilter(level)}
                className={`rounded-md border font-mono text-xs transition-colors ${
                  filter === level
                    ? "border-foreground bg-foreground text-background"
                    : "bg-muted/35 text-muted-foreground"
                }`}
              >
                {level}
              </Button>
            ))}
          </div>
        </DrawerHeader>

        <DrawerScrollBody className="space-y-2 border-y pt-3 pb-5">
          <DrawerSection
            label={`Console Stream (${visibleEntries.length})`}
            blurIndex={0}
            className="space-y-2"
          >
            {visibleEntries.map((entry, idx) => (
              <DrawerBlurItem
                key={entry.id}
                index={idx}
                className="rounded-lg border bg-muted/35 p-3 text-sm"
              >
                <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
                  <span>{entry.time}</span>
                  <Badge variant="outline">{entry.level}</Badge>
                </div>
                <p className="mt-1.5 font-mono text-xs text-foreground">
                  {entry.text}
                </p>
              </DrawerBlurItem>
            ))}
          </DrawerSection>
        </DrawerScrollBody>

        <DrawerFooter>
          <DrawerActionGroup className="w-full sm:w-auto">
            <DrawerClose asChild>
              <Button type="button" variant="outline">
                Done
              </Button>
            </DrawerClose>
          </DrawerActionGroup>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
