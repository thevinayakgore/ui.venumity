"use client";
import { useState } from "react";
import {
  Pagination,
  PaginationBar,
  PaginationNext,
  PaginationCounter,
  PaginationPrevious,
} from "./index";

const CONTACT_SHEETS = Array.from({ length: 18 }, (_, i) => ({
  sheet: i + 1,
  filmRoll: i + 1,
  frames: 24,
}));

export default function CompactStripDemo() {
  const [page, setPage] = useState(4);
  const current = CONTACT_SHEETS[page - 1] ?? CONTACT_SHEETS[0];

  return (
    <div className="flex flex-col items-center gap-5 max-w-md w-full">
      <div className="flex items-center justify-between px-4 py-3 bg-card border text-sm shadow-lg/5 rounded-xl w-full">
        <span className="flex items-center gap-2 font-medium text-foreground">
          Kodak Portra 400 ✅ Roll <span className="text-lg font-semibold text-primary">#{current.filmRoll}</span>
        </span>
        <span className="text-muted-foreground tabular-nums">
          {current.frames} frames
        </span>
      </div>

      <Pagination
        page={page}
        totalPages={CONTACT_SHEETS.length}
        onPageChange={setPage}
      >
        <PaginationBar className="gap-2">
          <PaginationPrevious />
          <PaginationCounter />
          <PaginationNext />
        </PaginationBar>
      </Pagination>
    </div>
  );
}
