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
} from "./index";

const SEARCH_SHARDS = Array.from({ length: 8 }, (_, i) => ({
  shard: i + 1,
  cluster: `us-east-shard-0${i + 1}`,
  docs: `${(i + 1) * 12}k docs`,
}));

export default function DisabledPagination() {
  const [page, setPage] = useState(2);

  const maxNum = 4;

  const totalPages = SEARCH_SHARDS.length;
  const pages = getVisiblePages(page, totalPages, maxNum);
  const current = SEARCH_SHARDS[page - 1] ?? SEARCH_SHARDS[0];

  return (
    <div className="flex flex-col items-center gap-5 max-w-md w-full">
      <div className="space-y-1 px-5 py-4 bg-card border text-sm shadow-lg/5 rounded-xl w-full">
        <h3 className="text-base md:text-lg font-medium text-foreground">
          Reindexing {current.cluster} ({current.docs})…
        </h3>
        <p className="text-sm md:text-base text-muted-foreground">
          Controls locked
        </p>
      </div>

      <Pagination
        page={page}
        totalPages={totalPages}
        maxNum={maxNum}
        disabled
        onPageChange={setPage}
      >
        <PaginationBar>
          <PaginationPrevious />
          {pages.map((p) => (
            <PaginationButton key={p} value={p} />
          ))}
          <PaginationNext />
          <PaginationCounter label="Locked" />
        </PaginationBar>
      </Pagination>
    </div>
  );
}
