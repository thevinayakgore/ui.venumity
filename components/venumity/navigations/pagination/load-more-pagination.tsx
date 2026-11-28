"use client";
import React, { useState } from "react";
import { Pagination, PaginationLoadMore } from "./index";

const ACTIVITY_FEED = Array.from({ length: 24 }, (_, i) => ({
  id: i + 1,
  event: `Deployment #${240 + i} completed`,
  branch: i % 2 === 0 ? "main" : "staging",
  timestamp: `${i + 2}m ago`,
}));

export default function LoadMorePagination() {
  const totalCount = ACTIVITY_FEED.length;
  const batchSize = 4;
  const [loaded, setLoaded] = useState(batchSize);
  const [loading, setLoading] = useState(false);

  function handleLoadMore() {
    if (loading || loaded >= totalCount) return;
    setLoading(true);
    window.setTimeout(() => {
      setLoaded((prev) => Math.min(totalCount, prev + batchSize));
      setLoading(false);
    }, 400);
  }

  return (
    <div className="flex flex-col items-center gap-5 max-w-xl w-full">
      <div className="space-y-2.5 p-5 bg-card border text-sm overflow-y-auto shadow-lg/5 rounded-xl w-full max-h-80">
        {ACTIVITY_FEED.slice(0, loaded).map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between rounded-lg border bg-muted p-3"
          >
            <div className="flex items-center gap-2">
              <span className="size-2.5 bg-teal-500 rounded-full" />
              <span className="text-sm font-medium text-foreground">
                {item.event}
              </span>
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              {item.branch} · {item.timestamp}
            </span>
          </div>
        ))}
      </div>

      <Pagination
        page={Math.ceil(loaded / batchSize)}
        totalPages={Math.ceil(totalCount / batchSize)}
        onPageChange={() => {}}
      >
        <PaginationLoadMore
          isLoading={loading}
          hasMore={loaded < totalCount}
          loadedCount={loaded}
          totalCount={totalCount}
          onLoadMore={handleLoadMore}
        />
      </Pagination>
    </div>
  );
}
