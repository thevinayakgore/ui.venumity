"use client";
import { useMemo, useState } from "react";
import {
  Pagination,
  PaginationBar,
  PaginationNext,
  PaginationGroup,
  getVisiblePages,
  PaginationButton,
  PaginationPrevious,
  PaginationSeparator,
  PaginationSortButton,
  PaginationResetButton,
} from "./index";

const RELEASES = Array.from({ length: 24 }, (_, i) => ({
  id: i + 1,
  name: `Component Build v${1 + Math.floor(i / 6)}.${i % 6}`,
  tag: ["Stable", "Beta", "RC"][i % 3],
}));

export default function GroupedPagination() {
  const [page, setPage] = useState(1);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const perPage = 4;
  const maxNum = 4;

  const sorted = useMemo(
    () => (sortDir === "asc" ? RELEASES : [...RELEASES].reverse()),
    [sortDir],
  );
  const totalPages = Math.ceil(sorted.length / perPage);
  const pages = getVisiblePages(page, totalPages, maxNum);
  const visible = sorted.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="flex flex-col items-center gap-5 max-w-xl w-full">
      <div className="space-y-2.5 p-5 bg-card border text-sm shadow-lg/5 rounded-xl w-full">
        <p className="text-xs text-muted-foreground">
          Page {page} · Sorted {sortDir.toUpperCase()}
        </p>
        {visible.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between border-t pt-1.5 text-foreground"
          >
            <span className="font-medium">{item.name}</span>
            <span className="text-muted-foreground">{item.tag}</span>
          </div>
        ))}
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        maxNum={maxNum}
        onPageChange={setPage}
      >
        <PaginationBar className="gap-1.5">
          <PaginationGroup>
            <PaginationPrevious />
            <PaginationNext />
          </PaginationGroup>
          {pages.map((p) => (
            <PaginationButton key={p} value={p} />
          ))}
          <PaginationSeparator />
          <PaginationSortButton
            direction={sortDir}
            onToggleSort={() =>
              setSortDir((d) => (d === "asc" ? "desc" : "asc"))
            }
          />
          <PaginationResetButton />
        </PaginationBar>
      </Pagination>
    </div>
  );
}
