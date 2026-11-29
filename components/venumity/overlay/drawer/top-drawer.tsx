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

const EDGE_NODES = [
  { code: "ap-south-1", city: "Mumbai", latency: "16ms", uptime: "99.99%" },
  { code: "us-east-1", city: "N. Virginia", latency: "24ms", uptime: "99.98%" },
  {
    code: "eu-central-1",
    city: "Frankfurt",
    latency: "29ms",
    uptime: "99.99%",
  },
];

export default function TopDrawerDemo() {
  const [selectedRegion, setSelectedRegion] = useState(
    EDGE_NODES[0].code,
  );

  return (
    <Drawer side="top">
      <DrawerTrigger asChild>
        <Button shimmer size="lg">
          Open Drawer
        </Button>
      </DrawerTrigger>

      <DrawerContent
        title="Edge Cluster Telemetry"
        description="Live round-trip latency and availability across primary regions."
      >
        <DrawerHeader className="pb-2">
          <DrawerTitle className="sr-only">Edge Cluster Telemetry</DrawerTitle>
          <DrawerDescription className="sr-only">
            Region latency overview inside top sheet
          </DrawerDescription>
        </DrawerHeader>

        <DrawerScrollBody className="space-y-3 border-y pt-3 pb-5">
          <DrawerSection label="Edge Regions" blurIndex={0}>
            <div className="flex flex-col gap-2">
              {EDGE_NODES.map((node, idx) => (
                <DrawerBlurItem key={node.code} index={idx}>
                  <button
                    type="button"
                    onClick={() => setSelectedRegion(node.code)}
                    className={`w-full rounded-lg border p-3 text-left transition-colors ${
                      selectedRegion === node.code
                        ? "border-foreground bg-accent"
                        : "bg-muted/35 hover:bg-muted/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-xs text-muted-foreground">
                        {node.code}
                      </span>
                      <Badge variant="outline">{node.uptime}</Badge>
                    </div>
                    <p className="mt-2 font-mono text-base font-semibold">
                      {node.latency}
                    </p>
                    <p className="text-xs text-muted-foreground">{node.city}</p>
                  </button>
                </DrawerBlurItem>
              ))}
            </div>
          </DrawerSection>

          <DrawerInset blurIndex={3} className="text-muted-foreground">
            Selected node :{" "}
            <span className="font-mono font-semibold text-foreground">
              {selectedRegion}
            </span>{" "}
            · Drag the bottom handle upward past one-third height to close.
          </DrawerInset>
        </DrawerScrollBody>

        <DrawerFooter>
          <DrawerActionGroup className="w-full sm:w-auto">
            <DrawerClose asChild>
              <Button shimmer type="button">
                Acknowledge
              </Button>
            </DrawerClose>
          </DrawerActionGroup>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
