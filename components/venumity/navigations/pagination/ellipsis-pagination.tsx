"use client";
import { useState } from "react";
import {
  Pagination,
  PaginationBar,
  PaginationNext,
  getVisiblePages,
  PaginationButton,
  PaginationEllipsis,
  PaginationPrevious,
} from "./index";
import { Badge } from "../../data-display/badge";

const ARCHIVE_BATCHES = Array.from({ length: 25 }, (_, i) => ({
  batch: i + 1,
  rangeStart: i * 500 + 1,
  rangeEnd: (i + 1) * 500,
  checksum: `sha256-${(8400 + i * 17).toString(16)}`,
}));

export default function EllipsisPagination() {
  const [page, setPage] = useState(7);
  const totalPages = ARCHIVE_BATCHES.length;
  const windowPages = getVisiblePages(page, totalPages, 3);
  const current = ARCHIVE_BATCHES[page - 1] ?? ARCHIVE_BATCHES[0];

  return (
    <div className="flex flex-col items-center gap-5 max-w-xl w-full">
      <div className="space-y-5 p-5 bg-card border text-sm shadow-lg/5 rounded-xl w-full">
        <div>
          <p className="text-sm md:text-base font-medium text-foreground">
            Archive Batch #{String(current.batch).padStart(2, "0")}
          </p>
          <p className="text-sm text-muted-foreground">
            Records {current.rangeStart} – {current.rangeEnd} (
            {current.checksum})
          </p>
        </div>
        <Badge
          size="sm"
          variant="outline"
          className="p-3 bg-muted text-xs font-medium rounded-sm"
        >
          p.{page}/{totalPages}
        </Badge>
      </div>

      <Pagination
        maxNum={5}
        page={page}
        onPageChange={setPage}
        totalPages={totalPages}
      >
        <PaginationBar>
          <PaginationPrevious />
          {windowPages[0] > 1 && <PaginationButton value={1} />}
          {windowPages[0] > 2 && <PaginationEllipsis />}
          {windowPages.map((p) => (
            <PaginationButton key={p} value={p} />
          ))}
          {windowPages[windowPages.length - 1] < totalPages - 1 && (
            <PaginationEllipsis />
          )}
          {windowPages[windowPages.length - 1] < totalPages && (
            <PaginationButton value={totalPages} />
          )}
          <PaginationNext />
        </PaginationBar>
      </Pagination>
    </div>
  );
}
