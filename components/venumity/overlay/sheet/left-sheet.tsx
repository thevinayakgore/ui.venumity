"use client";
import * as React from "react";
import { Button } from "../../actions/button";
import { Compass, Search } from "lucide-react";
import { Badge } from "../../data-display/badge";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetBlurItem,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetDivider,
  SheetEmptyState,
  SheetFooter,
  SheetHeader,
  SheetMetaRow,
  SheetScrollBody,
  SheetSection,
  SheetTitle,
  SheetToolbar,
  SheetTrigger,
} from "./index";

const NAV_ROUTES = [
  { label: "Components", path: "/components" },
  { label: "Motion Presets", path: "/motion" },
  { label: "Design Tokens", path: "/tokens" },
  { label: "Registry Index", path: "/registry" },
];

export default function LeftSheetDemo() {
  const [selected, setSelected] = React.useState("/components");
  const [query, setQuery] = React.useState("");

  const items = NAV_ROUTES.filter(
    (r) =>
      r.label.toLowerCase().includes(query.toLowerCase()) ||
      r.path.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="flex w-full items-center justify-center p-5 md:p-10">
      <div className="flex w-full max-w-md flex-col gap-5 rounded-3xl border bg-sidebar p-5 shadow-lg">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="shiny" size="lg">
            <Compass className="size-3.5" />
            side=&quot;left&quot;
          </Badge>
          <span className="font-mono text-xs text-muted-foreground">
            {selected}
          </span>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-lg font-semibold md:text-xl">Left Sheet</h1>
          <p className="text-sm text-muted-foreground">
            Left-anchored navigation drawer with route search and staggered blur
            reveal.
          </p>
        </div>

        <Separator />

        <Sheet>
          <SheetTrigger asChild>
            <Button shimmer size="lg" leftIcon={<Compass className="size-4" />}>
              Menu
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader className="border-b pb-4">
              <SheetTitle>Workspace Menu</SheetTitle>
              <SheetDescription>
                Jump across core sections with blurred item stagger.
              </SheetDescription>
            </SheetHeader>
            <SheetToolbar>
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-2.5 left-2.5 size-3.5 text-muted-foreground" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter routes..."
                  className="h-8 w-full rounded-md border bg-background/80 pr-2.5 pl-8 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </SheetToolbar>
            <SheetScrollBody className="space-y-3">
              <SheetSection label="Routes" blurIndex={0} className="space-y-2">
                {items.length > 0 ? (
                  items.map((item, idx) => (
                    <SheetBlurItem key={item.path} index={idx}>
                      <button
                        type="button"
                        onClick={() => setSelected(item.path)}
                        className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors ${
                          selected === item.path
                            ? "border-foreground bg-accent font-medium"
                            : "bg-muted/35 hover:bg-muted/65"
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className="font-mono text-xs text-muted-foreground">
                          {item.path}
                        </span>
                      </button>
                    </SheetBlurItem>
                  ))
                ) : (
                  <SheetEmptyState
                    title="No matching route"
                    description={`No route matches "${query}".`}
                    blurIndex={1}
                  >
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setQuery("")}
                    >
                      Reset
                    </Button>
                  </SheetEmptyState>
                )}
              </SheetSection>
              <SheetDivider label="Target" />
              <SheetMetaRow
                label="Active Route"
                value={selected}
                blurIndex={2}
              />
            </SheetScrollBody>
            <SheetFooter className="border-t">
              <SheetClose asChild>
                <Button shimmer type="button">
                  Open {selected}
                </Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
