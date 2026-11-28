"use client";
import { useState } from "react";
import {
  Pagination,
  PaginationBar,
  PaginationNext,
  getVisiblePages,
  PaginationButton,
  PaginationPrevious,
} from "./index";

const DESIGN_NOTES = Array.from({ length: 32 }, (_, i) => ({
  id: i + 1,
  title: `Design System Note #${String(i + 1).padStart(2, "0")}`,
  category: ["Motion", "Tokens", "Layout", "Accessibility"][i % 4],
  readTime: `${3 + (i % 5)} min read`,
}));

export default function MaxNumPagination() {
  const [page, setPage] = useState(2);

  const perPage = 4;
  const maxNum = 5;

  const totalPages = Math.ceil(DESIGN_NOTES.length / perPage);
  const pages = getVisiblePages(page, totalPages, maxNum);
  const items = DESIGN_NOTES.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="flex flex-col items-center gap-5 max-w-xl w-full">
      <div className="p-3 bg-card border shadow-md rounded-xl w-full">
        <ul className="divide-y text-xs">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between py-2 first:pt-0.5 last:pb-0.5"
            >
              <span className="font-medium text-foreground">{item.title}</span>
              <span className="text-muted-foreground">
                {item.category} · {item.readTime}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <Pagination
        page={page}
        maxNum={maxNum}
        onPageChange={setPage}
        totalPages={totalPages}
      >
        <PaginationBar>
          <PaginationPrevious />
          {pages.map((p) => (
            <PaginationButton key={p} value={p} />
          ))}
          <PaginationNext />
        </PaginationBar>
          <span className="text-center text-[0.65rem] leading-none font-medium text-muted-foreground">{"maxNum={5}"}</span>
      </Pagination>
    </div>
  );
}
