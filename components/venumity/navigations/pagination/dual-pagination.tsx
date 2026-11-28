"use client";
import { useState } from "react";
import {
  Pagination,
  PaginationBar,
  PaginationNext,
  getVisiblePages,
  PaginationButton,
  PaginationCounter,
  PaginationPrevious,
  PaginationRangeInfo,
} from "./index";

const COMPONENT_BATCHES = Array.from({ length: 14 }, (_, i) => ({
  batch: i + 1,
  suite: ["Navigation", "Overlays", "Inputs", "Feedback"][i % 4],
  count: 25,
}));

export default function DualPagination() {
  const [page, setPage] = useState(2);
  const maxNum = 4;
  const totalPages = COMPONENT_BATCHES.length;
  const pages = getVisiblePages(page, totalPages, maxNum);
  const current = COMPONENT_BATCHES[page - 1] ?? COMPONENT_BATCHES[0];

  return (
    <div className="flex flex-col items-center gap-5 max-w-xl w-full">
      <div className="space-y-1 px-4 py-3 bg-card border text-sm shadow-lg/5 rounded-xl w-full">
        <h3 className="text-base md:text-lg font-medium text-foreground">
          {current.suite} Suite · Batch #{current.batch}
        </h3>
        <p className="text-muted-foreground tabular-nums">
          {current.count} components per page
        </p>
      </div>

      <Pagination
        page={page}
        maxNum={maxNum}
        onPageChange={setPage}
        totalPages={totalPages}
      >
        <PaginationBar className="justify-between">
          <PaginationPrevious />
          <div className="flex items-center gap-0.5">
            {pages.map((p) => (
              <PaginationButton key={p} value={p} />
            ))}
          </div>
          <PaginationNext />
        </PaginationBar>
        <PaginationBar className="gap-2 px-2">
          <PaginationRangeInfo pageSize={25} totalItems={350} />
          <PaginationCounter />
        </PaginationBar>
      </Pagination>
    </div>
  );
}
