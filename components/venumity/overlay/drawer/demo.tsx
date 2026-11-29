"use client";
import * as React from "react";
import { Button } from "../../actions/button";
import { Badge } from "../../data-display/badge";
import { Separator } from "@/components/ui/separator";
import { Layers, Search, SlidersHorizontal } from "lucide-react";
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
  DrawerDescription,
  DrawerActionGroup,
} from "./index";
import { Checkbox } from "@/components/ui/checkbox";

/* ─── Rich Inline Data ──────────────────────────────────────── */

const CAPABILITY_MODULES = [
  {
    id: "motion-shell",
    label: "Layered Motion Shell",
    group: "Motion",
    version: "v2.4.0",
    primitives: 24,
    summary:
      "Outer translucent backdrop frame paired with an inner sidebar surface.",
  },
  {
    id: "drag-handle",
    label: "Directional Drag Handle",
    group: "Gestures",
    version: "v2.4.0",
    primitives: 14,
    summary:
      "Pointer-captured drag dismissal past 1/3rd height along drag direction.",
  },
  {
    id: "scroll-body",
    label: "Anchored Scroll Body",
    group: "Layout",
    version: "v2.3.2",
    primitives: 19,
    summary:
      "Independent scrollable region with overscroll containment and sticky footer.",
  },
  {
    id: "css-tokens",
    label: "Semantic CSS Tokens",
    group: "Theming",
    version: "v2.3.0",
    primitives: 31,
    summary:
      "Driven by border, sidebar, card-foreground, muted, and ring tokens.",
  },
  {
    id: "focus-trap",
    label: "Base UI Focus & Escape",
    group: "Accessibility",
    version: "v2.2.5",
    primitives: 31,
    summary:
      "Accessible portal management, focus trap, and keyboard Escape support.",
  },
  {
    id: "blur-stagger",
    label: "Staggered Blur Reveal",
    group: "Motion",
    version: "v2.2.0",
    primitives: 24,
    summary:
      "Sequential opacity, vertical offset, and blur(10px) reveal on sections.",
  },
];

const RUNTIME_PRESETS = [
  {
    key: "snapToThird",
    title: "Strict 1/3rd Height Threshold",
    detail: "Require dragging at least 33% of drawer height before closing.",
  },
  {
    key: "pinActionBar",
    title: "Pin Action Group at Bottom",
    detail:
      "Keep primary and secondary actions anchored below the scroll area.",
  },
  {
    key: "showMetaCounts",
    title: "Display Primitive Counts",
    detail: "Show sub-primitive counts and release tags inside each row.",
  },
];

export default function DrawerPartsDemoPage() {
  const [selectedIds, setSelectedIds] = React.useState<string[]>([
    "motion-shell",
    "drag-handle",
    "scroll-body",
  ]);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeGroup, setActiveGroup] = React.useState<string>("All");
  const [presetState, setPresetState] = React.useState<Record<string, boolean>>(
    {
      snapToThird: true,
      pinActionBar: true,
      showMetaCounts: true,
    },
  );

  const groups = [
    "All",
    "Motion",
    "Gestures",
    "Layout",
    "Theming",
    "Accessibility",
  ];

  const filteredModules = React.useMemo(() => {
    return CAPABILITY_MODULES.filter((item) => {
      const matchesGroup = activeGroup === "All" || item.group === activeGroup;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.label.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q);
      return matchesGroup && matchesQuery;
    });
  }, [activeGroup, searchQuery]);

  function toggleModule(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function togglePreset(key: string) {
    setPresetState((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  const totalPrimitives = CAPABILITY_MODULES.filter((m) =>
    selectedIds.includes(m.id),
  ).reduce((sum, item) => sum + item.primitives, 0);

  return (
    <div className="flex w-full items-center justify-center p-5 md:p-10">
      <div className="flex flex-col gap-5 p-5 bg-sidebar border shadow-lg rounded-3xl max-w-md w-full">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="shiny" size="lg">
            <Layers className="size-3.5" />
            side=&quot;bottom&quot;
          </Badge>
          <Badge
            size="lg"
            variant="outline"
            className="bg-background border-foreground/15"
          >
            {selectedIds.length} active
          </Badge>
          <Badge
            size="lg"
            variant="outline"
            className="bg-background border-foreground/15"
          >
            {totalPrimitives} primitives
          </Badge>
        </div>
        {/* Card Header */}
        <div className="flex items-start gap-3 w-full">
          <div className="space-y-1.5">
            <h1 className="mb-2 text-lg md:text-xl font-semibold">
              Drawer Demo
            </h1>
            <p className="text-sm text-muted-foreground">
              Demo combining DrawerSection, DrawerScrollBody, DrawerActionGroup,
              DrawerBlurItem, DrawerInset.
            </p>
          </div>
        </div>

        <Separator />

        {/* Live Summary Strip */}
        <div className="grid grid-cols-3 gap-2 px-4 py-3 bg-background border border-foreground/15 rounded-xl">
          <div>
            <p className="text-xs text-muted-foreground">Selected</p>
            <p className="mt-2 font-medium">
              {selectedIds.length} / {CAPABILITY_MODULES.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Primitives</p>
            <p className="mt-2 font-medium">{totalPrimitives}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Threshold</p>
            <p className="mt-2 font-medium">
              {presetState.snapToThird ? "33% height" : "Free drag"}
            </p>
          </div>
        </div>

        {/* Selected Chips Preview */}
        <div className="flex flex-wrap gap-2">
          {selectedIds.length > 0 ? (
            selectedIds.map((id) => {
              const found = CAPABILITY_MODULES.find((m) => m.id === id);
              if (!found) return null;
              return (
                <Badge
                  key={id}
                  size="lg"
                  variant="secondary"
                  className="bg-accent border-foreground/15"
                >
                  {found.label}
                </Badge>
              );
            })
          ) : (
            <span className="font-mono text-[11px] text-muted-foreground">
              No capability modules selected
            </span>
          )}
        </div>

        <Separator />

        <Drawer side="bottom">
          <DrawerTrigger asChild>
            <Button shimmer size="lg" leftIcon={<SlidersHorizontal />}>
              Configure Drawer
            </Button>
          </DrawerTrigger>

          <DrawerContent
            title="Drawer Capabilities & Presets"
            description="Search modules, filter by group, adjust behavior toggles, and drag the handle to close."
          >
            <DrawerHeader className="pb-2">
              <DrawerTitle className="sr-only">
                Drawer Capabilities &amp; Presets
              </DrawerTitle>
              <DrawerDescription className="sr-only">
                Interactive filter and toggle controls
              </DrawerDescription>

              {/* Search & Group Filter Bar */}
              <div className="space-y-2.5">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-2.5 left-3 size-3.5 text-muted-foreground" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search modules, groups, or behavior..."
                    className="h-9 w-full rounded-lg border bg-muted/40 pr-3 pl-8 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {groups.map((grp) => (
                    <Button
                      key={grp}
                      size="sm"
                      onClick={() => setActiveGroup(grp)}
                      className={`rounded-md border font-mono text-xs transition-colors ${
                        activeGroup === grp
                          ? "border-foreground bg-foreground text-background"
                          : "bg-muted/35 text-muted-foreground hover"
                      }`}
                    >
                      {grp}
                    </Button>
                  ))}
                </div>
              </div>
            </DrawerHeader>

            <DrawerScrollBody className="space-y-4 pt-3 pb-5 border-y">
              <DrawerSection
                blurIndex={0}
                className="space-y-2"
                label={`Capability Modules (${filteredModules.length})`}
              >
                {filteredModules.length > 0 ? (
                  filteredModules.map((mod, idx) => {
                    const checked = selectedIds.includes(mod.id);
                    return (
                      <DrawerBlurItem key={mod.id} index={idx}>
                        <div className="flex cursor-pointer items-start justify-between gap-3 p-3 border text-sm rounded-lg">
                          <div className="flex items-start gap-2.5">
                            <Checkbox
                              checked={checked}
                              onCheckedChange={() => toggleModule(mod.id)}
                              className="mt-0.5 size-4.5"
                            />
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-medium">{mod.label}</span>
                                <Badge>{mod.group}</Badge>
                                <span className="font-mono text-xs text-muted-foreground">
                                  {mod.version}
                                </span>
                              </div>
                              <p className="text-xs leading-relaxed text-muted-foreground">
                                {mod.summary}
                              </p>
                            </div>
                          </div>

                          {presetState.showMetaCounts ? (
                            <Badge variant="outline" className="shrink-0">
                              {mod.primitives}
                            </Badge>
                          ) : null}
                        </div>
                      </DrawerBlurItem>
                    );
                  })
                ) : (
                  <DrawerInset
                    blurIndex={1}
                    className="text-center text-muted-foreground"
                  >
                    No modules match &quot;{searchQuery}&quot; in {activeGroup}.
                  </DrawerInset>
                )}
              </DrawerSection>

              <DrawerSection
                label="Behavior Toggles"
                blurIndex={1}
                className="space-y-2"
              >
                {RUNTIME_PRESETS.map((preset) => {
                  const enabled = Boolean(presetState[preset.key]);
                  return (
                    <label
                      key={preset.key}
                      className="flex cursor-pointer items-start justify-between gap-3 p-3 border text-sm rounded-lg"
                    >
                      <div className="space-y-0.5">
                        <p className="font-medium">{preset.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {preset.detail}
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        onClick={() => togglePreset(preset.key)}
                        className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full border p-0.5 transition-colors ${
                          enabled
                            ? "border-foreground bg-foreground justify-end"
                            : "border-border bg-muted justify-start"
                        }`}
                      >
                        <span
                          className={`size-4 rounded-full transition-colors ${
                            enabled ? "bg-background" : "bg-foreground/60"
                          }`}
                        />
                      </button>
                    </label>
                  );
                })}
              </DrawerSection>
            </DrawerScrollBody>

            <DrawerFooter>
              <DrawerActionGroup className="w-full sm:w-auto">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSelectedIds([]);
                    setSearchQuery("");
                    setActiveGroup("All");
                  }}
                >
                  Reset
                </Button>
                <DrawerClose asChild>
                  <Button shimmer type="button">
                    Apply ({selectedIds.length})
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
