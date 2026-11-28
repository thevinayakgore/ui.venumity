"use client";
import { useState } from "react";
import {
  Pagination,
  PaginationBar,
  PaginationNext,
  PaginationButton,
  PaginationPrevious,
} from "./index";

const HANDBOOK_CHAPTERS = [
  {
    page: 1,
    label: "Overview",
    note: "High-level goals and architecture scope.",
  },
  {
    page: 2,
    label: "Tokens",
    note: "Surface, border, text, and motion primitives.",
  },
  {
    page: 3,
    label: "Primitives",
    note: "Accessible compound slots with smooth layout transitions.",
  },
  {
    page: 4,
    label: "Patterns",
    note: "Real-world compositions for tables, wizards, and feeds.",
  },
  {
    page: 5,
    label: "Changelog",
    note: "Versioned updates and migration notes.",
  },
];

export default function NamedPagination() {
  const [page, setPage] = useState(3);
  const activeChapter = HANDBOOK_CHAPTERS[page - 1] ?? HANDBOOK_CHAPTERS[0];

  return (
    <div className="flex flex-col items-center gap-5 max-w-lg w-full">
      <div className="space-y-1 px-4 py-3 bg-card border text-sm shadow-lg/5 rounded-xl w-full">
        <p className="text-sm font-semibold text-foreground">
          {activeChapter.label}
        </p>
        <p className="text-muted-foreground">{activeChapter.note}</p>
      </div>

      <Pagination
        page={page}
        onPageChange={setPage}
        totalPages={HANDBOOK_CHAPTERS.length}
      >
        <PaginationBar>
          <PaginationPrevious />
          {HANDBOOK_CHAPTERS.map((chapter) => (
            <PaginationButton
              key={chapter.page}
              value={chapter.page}
              className="w-auto px-2.5"
            >
              {chapter.label}
            </PaginationButton>
          ))}
          <PaginationNext />
        </PaginationBar>
      </Pagination>
    </div>
  );
}
