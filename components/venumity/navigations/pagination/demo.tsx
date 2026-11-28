"use client";
import { useMemo, useState } from "react";
import {
  Pagination,
  PaginationBar,
  PaginationLast,
  PaginationNext,
  PaginationFirst,
  getVisiblePages,
  PaginationGroup,
  PaginationButton,
  PaginationCounter,
  PaginationEllipsis,
  PaginationPrevious,
  PaginationRangeInfo,
  PaginationJumpInput,
  PaginationSeparator,
  PaginationSortButton,
  PaginationProgressBar,
  PaginationResetButton,
  PaginationPageSizeSelect,
} from "./index";

const DEPLOYMENT_RECORDS = Array.from({ length: 85 }, (_, i) => ({
  id: `DEP-${401 + i}`,
  service: ["web-app", "api-gateway", "worker-queue", "edge-cache"][i % 4],
  region: ["ap-south-1", "us-east-1", "eu-central-1"][i % 3],
  status:
    i % 4 === 0
      ? "Healthy"
      : i % 4 === 1
        ? "Deployed"
        : i % 4 === 2
          ? "Warming"
          : "Queued",
}));

export default function PaginationDemo() {
  const [page, setPage] = useState(3);
  const [pageSize, setPageSize] = useState(5);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const maxNum = 4;

  const sortedRecords = useMemo(
    () =>
      sortDir === "asc"
        ? DEPLOYMENT_RECORDS
        : [...DEPLOYMENT_RECORDS].reverse(),
    [sortDir],
  );

  const totalItems = sortedRecords.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const visiblePages = getVisiblePages(safePage, totalPages, maxNum);
  const rows = sortedRecords.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  return (
    <div className="flex flex-col items-center justify-center gap-5 p-5 md:p-10 max-w-5xl w-full">
      <div className="w-full overflow-x-auto rounded-xl border bg-card p-4 shadow-2xs">
        <div className="mb-3 flex items-center justify-between text-xs">
          <span className="font-semibold text-foreground">
            Deployment Queue ({sortDir.toUpperCase()})
          </span>
          <span className="text-muted-foreground tabular-nums">
            Page {safePage} of {totalPages}
          </span>
        </div>

        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b text-muted-foreground">
              <th className="pb-2 font-medium">ID</th>
              <th className="pb-2 font-medium">Service</th>
              <th className="pb-2 font-medium">Region</th>
              <th className="pb-2 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="py-2 font-mono text-muted-foreground">
                  {row.id}
                </td>
                <td className="py-2 font-medium text-foreground">
                  {row.service}
                </td>
                <td className="py-2 text-muted-foreground">{row.region}</td>
                <td className="py-2 text-right text-foreground">
                  {row.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        page={safePage}
        maxNum={maxNum}
        className="w-md"
        onPageChange={setPage}
        totalPages={totalPages}
      >
        <PaginationBar className="justify-between gap-2">
          <PaginationRangeInfo pageSize={pageSize} totalItems={totalItems} />
          <div className="flex flex-wrap items-center gap-1.5">
            <PaginationPageSizeSelect
              pageSize={pageSize}
              options={[5, 10, 20]}
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
            />
            <PaginationJumpInput />
          </div>
          <PaginationProgressBar />
        </PaginationBar>

        <PaginationBar className="justify-between gap-2">
          <PaginationGroup>
            <PaginationFirst />
            <PaginationPrevious />
          </PaginationGroup>

          <div className="flex items-center gap-0.5">
            {visiblePages[0] > 1 && <PaginationButton value={1} />}
            {visiblePages[0] > 2 && <PaginationEllipsis />}
            {visiblePages.map((p) => (
              <PaginationButton key={p} value={p} />
            ))}
            {visiblePages[visiblePages.length - 1] < totalPages - 1 && (
              <PaginationEllipsis />
            )}
            {visiblePages[visiblePages.length - 1] < totalPages && (
              <PaginationButton value={totalPages} />
            )}
          </div>

          <PaginationGroup>
            <PaginationNext />
            <PaginationLast />
          </PaginationGroup>
        </PaginationBar>

        <PaginationBar className="justify-between gap-2">
          <PaginationCounter />
          <div className="flex items-center gap-1">
            <PaginationSortButton
              direction={sortDir}
              onToggleSort={() =>
                setSortDir((prev) => (prev === "asc" ? "desc" : "asc"))
              }
            />
            <PaginationSeparator />
            <PaginationResetButton
              targetPage={1}
              onClick={() => setPageSize(5)}
            />
          </div>
        </PaginationBar>
      </Pagination>
    </div>
  );
}
