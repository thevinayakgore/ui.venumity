"use client";
import { useState } from "react";
import { Button } from "../../actions/button";
import { Badge } from "../../data-display/badge";
import { Checkbox } from "@/components/ui/checkbox";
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

const FACETS = [
  {
    id: "motion",
    label: "Layered Motion Shell",
    group: "Motion",
    version: "v2.4.0",
    primitives: 24,
    summary:
      "Outer translucent backdrop frame paired with an inner sidebar surface.",
  },
  {
    id: "drag",
    label: "Directional Drag Handle",
    group: "Gestures",
    version: "v2.4.0",
    primitives: 14,
    summary:
      "Pointer-captured drag dismissal past 1/3rd height along drag direction.",
  },
  {
    id: "scroll",
    label: "Anchored Scroll Body",
    group: "Layout",
    version: "v2.3.2",
    primitives: 19,
    summary:
      "Independent scrollable region with overscroll containment and sticky footer.",
  },
  {
    id: "tokens",
    label: "Semantic CSS Tokens",
    group: "Theming",
    version: "v2.3.0",
    primitives: 31,
    summary:
      "Driven by border, sidebar, card-foreground, muted, and ring tokens.",
  },
  {
    id: "focus",
    label: "Base UI Focus & Escape",
    group: "Accessibility",
    version: "v2.2.5",
    primitives: 31,
    summary:
      "Accessible portal management, focus trap, and keyboard Escape support.",
  },
];

export default function BottomDrawerDemo() {
  const [selected, setSelected] = useState<string[]>(["motion", "drag"]);

  function toggleFacet(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  return (
    <Drawer side="bottom">
      <DrawerTrigger asChild>
        <Button shimmer size="lg">
          Open Drawer
        </Button>
      </DrawerTrigger>

      <DrawerContent
        title="Filter Capabilities"
        description="Select component capabilities to narrow down results."
      >
        <DrawerHeader className="pb-2">
          <DrawerTitle className="sr-only">Filter Capabilities</DrawerTitle>
          <DrawerDescription className="sr-only">
            Select capabilities in the bottom drawer
          </DrawerDescription>
        </DrawerHeader>

        <DrawerScrollBody className="space-y-2 border-y pt-3 pb-5">
          <DrawerSection
            blurIndex={0}
            className="space-y-2"
            label={`Available Facets (${FACETS.length})`}
          >
            {FACETS.map((facet, idx) => {
              const checked = selected.includes(facet.id);
              return (
                <DrawerBlurItem key={facet.id} index={idx}>
                  <div className="flex cursor-pointer items-start justify-between gap-3 rounded-lg border p-3 text-sm">
                    <div className="flex items-start gap-2.5">
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => toggleFacet(facet.id)}
                        className="mt-0.5 size-4.5"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-medium">{facet.label}</span>
                          <Badge>{facet.group}</Badge>
                          <span className="font-mono text-xs text-muted-foreground">
                            {facet.version}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {facet.summary}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="shrink-0">
                      {facet.primitives}
                    </Badge>
                  </div>
                </DrawerBlurItem>
              );
            })}
          </DrawerSection>
        </DrawerScrollBody>

        <DrawerFooter>
          <DrawerActionGroup className="w-full sm:w-auto">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSelected([])}
            >
              Reset
            </Button>
            <DrawerClose asChild>
              <Button shimmer type="button">
                Apply ({selected.length})
              </Button>
            </DrawerClose>
          </DrawerActionGroup>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
