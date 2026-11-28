"use client";
import { useState } from "react";
import { Badge } from "../../data-display/badge";
import {
  Pagination,
  PaginationBar,
  PaginationNext,
  PaginationCounter,
  PaginationPrevious,
  PaginationTimelineTrack,
} from "./index";

const RELEASE_MILESTONES = [
  {
    version: "v0.1 Init",
    date: "Jan 2026",
    summary: "Established base tokens, CSS variables, and repository layout.",
  },
  {
    version: "v1.0 Core",
    date: "Mar 2026",
    summary:
      "Shipped core primitives with accessible focus and keyboard support.",
  },
  {
    version: "v2.0 Motion",
    date: "Jul 2026",
    summary: "Added shared layoutId indicators and reduced-motion guards.",
  },
  {
    version: "v3.0 Cloud",
    date: "Nov 2026",
    summary: "Introduced multi-surface demos, streaming feeds, and step rails.",
  },
  {
    version: "v3.1 Forms",
    date: "Dec 2026",
    summary:
      "Refined form controls with validation states, helper text, and consistent field spacing.",
  },
  {
    version: "v3.2 Navigation",
    date: "Dec 2026",
    summary:
      "Improved sidebar, breadcrumb, pagination, and tab navigation patterns across responsive layouts.",
  },
  {
    version: "v3.3 Data Display",
    date: "Jan 2027",
    summary:
      "Added tables, stat cards, timelines, empty states, and structured content layouts.",
  },
  {
    version: "v3.4 Overlays",
    date: "Jan 2027",
    summary:
      "Standardized dialogs, sheets, popovers, tooltips, and command menus with focus management.",
  },
  {
    version: "v3.5 Charts",
    date: "Feb 2027",
    summary:
      "Introduced line, bar, area, and pie chart patterns with accessible legends and responsive sizing.",
  },
  {
    version: "v3.6 Media",
    date: "Feb 2027",
    summary:
      "Expanded image, avatar, carousel, and gallery components with optimized loading and interaction states.",
  },
  {
    version: "v3.7 Developer Experience",
    date: "Mar 2027",
    summary:
      "Added registry metadata, usage examples, prop documentation, and component preview patterns.",
  },
  {
    version: "v4.0 Platform",
    date: "Mar 2027",
    summary:
      "Unified theming, dark mode, responsive utilities, and cross-component design conventions.",
  },
];

export default function TimelinePagination() {
  const [era, setEra] = useState(2);
  const current = RELEASE_MILESTONES[era - 1] ?? RELEASE_MILESTONES[0];

  return (
    <div className="flex flex-col gap-5 max-w-xl w-full">
      <div className="space-y-2.5 p-5 bg-card border text-sm shadow-lg/5 rounded-xl w-full">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-foreground">
            {current.version}
          </span>
          <Badge variant="shiny" className="rounded-sm">
            {current.date}
          </Badge>
        </div>
        <p className="text-muted-foreground">{current.summary}</p>
      </div>

      <Pagination
        page={era}
        onPageChange={setEra}
        maxNum={RELEASE_MILESTONES.length}
        totalPages={RELEASE_MILESTONES.length}
      >
        <PaginationTimelineTrack
          milestones={RELEASE_MILESTONES.map((m, idx) => ({
            page: idx + 1,
            label: m.version,
            time: m.date,
          }))}
          className="gap-2"
        />
        <PaginationBar className="justify-between">
          <PaginationPrevious>Earlier</PaginationPrevious>
          <PaginationCounter label="Milestone" />
          <PaginationNext>Later</PaginationNext>
        </PaginationBar>
      </Pagination>
    </div>
  );
}
