"use client";
import { useState } from "react";
import {
  Pagination,
  PaginationBar,
  PaginationNext,
  PaginationCounter,
  PaginationPrevious,
  PaginationProgressBar,
} from "./index";

const GUIDE_SECTIONS = [
  {
    heading: "1. Architectural Principles",
    body: "Keep primitives unopinionated about surrounding content while owning interaction state and motion.",
  },
  {
    heading: "2. Shared Layout Indicators",
    body: "Use Framer Motion layoutId pills so active states glide smoothly across sibling buttons.",
  },
  {
    heading: "3. Controlled vs. Uncontrolled State",
    body: "Pass page and onPageChange from your route, table, or step controller for single-source sync.",
  },
  {
    heading: "4. Accessibility & Focus",
    body: "Preserve semantic nav elements, aria-current='page', and visible focus rings.",
  },
  {
    heading: "5. Streaming & Infinite Feeds",
    body: "Combine batch counters with explicit load-more buttons or intersection sentinels.",
  },
  {
    heading: "6. Production Checklist",
    body: "Verify tabular numbers, empty states, and boundary disabled states before release.",
  },
];

export default function ReadingProgressDemo() {
  const [section, setSection] = useState(3);
  const current = GUIDE_SECTIONS[section - 1] ?? GUIDE_SECTIONS[0];

  return (
    <div className="flex flex-col items-center gap-5 max-w-xl w-full">
      <div className="space-y-1 px-5 py-4 bg-card border text-sm shadow-lg/5 rounded-xl w-full">
        <p className="text-base md:text-lg font-medium text-foreground">
          {current.heading}
        </p>
        <p className="text-sm md:text-base text-muted-foreground">{current.body}</p>
      </div>

      <Pagination
        page={section}
        className="p-2 gap-2"
        onPageChange={setSection}
        totalPages={GUIDE_SECTIONS.length}
      >
        <PaginationProgressBar className="h-2.5" />
        <PaginationBar className="gap-2">
          <PaginationPrevious className="pr-3">Prev Section</PaginationPrevious>
          <PaginationCounter label="Section" />
          <PaginationNext className="pl-3">Next Section</PaginationNext>
        </PaginationBar>
      </Pagination>
    </div>
  );
}
