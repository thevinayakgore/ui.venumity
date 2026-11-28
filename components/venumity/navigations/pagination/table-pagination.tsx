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
  PaginationRangeInfo,
  PaginationJumpInput,
  PaginationPageSizeSelect,
} from "./index";

const TEAM_MEMBERS = Array.from({ length: 96 }, (_, i) => ({
  id: `USR-${1001 + i}`,
  name: [
    "Aarav Kulkarni",
    "Meera Nair",
    "Rohan Deshmukh",
    "Ananya Joshi",
    "Kabir Mehta",
    "Diya Patwardhan",
  ][i % 6],
  role: ["Design Engineer", "Frontend Dev", "Product Lead", "QA Engineer"][
    i % 4
  ],
  status: i % 3 === 0 ? "Active" : i % 3 === 1 ? "In Review" : "Queued",
}));

export default function TablePagination() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const maxNum = 4;

  const totalItems = TEAM_MEMBERS.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  const safePage = Math.min(page, totalPages);
  const pages = getVisiblePages(safePage, totalPages, maxNum);

  const rows = TEAM_MEMBERS.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-4">
      <div className="w-full overflow-x-auto rounded-xl border bg-card p-3 shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b text-muted-foreground">
              <th className="pb-2 font-medium">ID</th>
              <th className="pb-2 font-medium">Member</th>
              <th className="pb-2 font-medium">Role</th>
              <th className="pb-2 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="py-2 font-mono text-muted-foreground">
                  {row.id}
                </td>
                <td className="py-2 font-medium text-foreground">{row.name}</td>
                <td className="py-2 text-muted-foreground">{row.role}</td>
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
        totalPages={totalPages}
        maxNum={maxNum}
        onPageChange={setPage}
      >
        <PaginationBar className="justify-between gap-2">
          <PaginationRangeInfo pageSize={pageSize} totalItems={totalItems} />
          <PaginationPageSizeSelect
            pageSize={pageSize}
            options={[5, 10, 20]}
            onPageSizeChange={(nextSize) => {
              setPageSize(nextSize);
              setPage(1);
            }}
          />
          <PaginationJumpInput />
        </PaginationBar>
        <PaginationBar className="justify-center">
          <PaginationFirst />
          <PaginationPrevious />
          {pages.map((p) => (
            <PaginationButton key={p} value={p} />
          ))}
          <PaginationNext />
          <PaginationLast />
        </PaginationBar>
      </Pagination>
    </div>
  );
}
