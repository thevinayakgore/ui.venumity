"use client";
import { useState } from "react";
import {
  Pagination,
  PaginationBar,
  PaginationLast,
  PaginationNext,
  PaginationFirst,
  getVisiblePages,
  PaginationButton,
  PaginationPrevious,
  PaginationJumpInput,
} from "./index";

const AUDIT_LOGS = Array.from({ length: 42 }, (_, i) => ({
  page: i + 1,
  actor: ["system@venumity.com", "deploy@venumity.com", "admin@venumity.com"][
    i % 3
  ],
  action: ["Rotated API key", "Published package", "Updated DNS record"][i % 3],
}));

export default function JumpPagination() {
  const [page, setPage] = useState(9);
  const maxNum = 4;
  const totalPages = AUDIT_LOGS.length;
  const pages = getVisiblePages(page, totalPages, maxNum);
  const entry = AUDIT_LOGS[page - 1] ?? AUDIT_LOGS[0];

  return (
    <div className="flex flex-col items-center gap-5 max-w-lg w-full">
      <div className="space-y-3 px-4 py-3 bg-card border text-sm shadow-lg/5 rounded-xl w-full">
        <div>
          <p className="text-base md:text-lg font-medium text-foreground">
            Audit Ledger — Page {entry.page} of {totalPages}
          </p>
          <p className="text-sm text-muted-foreground">
            {entry.action} by {entry.actor}
          </p>
        </div>
        <span className="text-xs text-muted-foreground">Type page &amp; press Go</span>
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        maxNum={maxNum}
        onPageChange={setPage}
      >
        <PaginationBar>
          <PaginationFirst />
          <PaginationPrevious />
          {pages.map((p) => (
            <PaginationButton key={p} value={p} />
          ))}
          <PaginationNext />
          <PaginationLast />
          <PaginationJumpInput />
        </PaginationBar>
      </Pagination>
    </div>
  );
}
