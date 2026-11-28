"use client";
import { useState } from "react";
import {
  Pagination,
  PaginationBar,
  PaginationLast,
  PaginationNext,
  PaginationFirst,
  PaginationCounter,
  PaginationPrevious,
} from "./index";

const DECK_SLIDES = Array.from({ length: 15 }, (_, i) => ({
  slide: i + 1,
  topic: [
    "Executive Summary",
    "Architecture Overview",
    "Performance Benchmarks",
    "Q4 Roadmap",
    "Next Steps",
  ][i % 5],
}));

export default function BoundaryJumpPagination() {
  const [page, setPage] = useState(5);
  const current = DECK_SLIDES[page - 1] ?? DECK_SLIDES[0];

  return (
    <div className="flex flex-col items-center gap-5 max-w-md w-full">
      <div className="space-y-1 px-5 py-4 bg-card border text-sm shadow-lg/5 rounded-xl w-full">
        <h3 className="text-base md:text-lg font-medium text-foreground">
          Slide #{current.slide} : {current.topic}
        </h3>
        <p className="text-sm md:text-base text-muted-foreground">
          Jump to start or end
        </p>
      </div>

      <Pagination
        page={page}
        totalPages={DECK_SLIDES.length}
        onPageChange={setPage}
      >
        <PaginationBar>
          <PaginationFirst />
          <PaginationPrevious />
          <PaginationCounter />
          <PaginationNext />
          <PaginationLast />
        </PaginationBar>
      </Pagination>
    </div>
  );
}
