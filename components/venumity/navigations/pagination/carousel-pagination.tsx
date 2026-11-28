"use client";
import { useEffect, useState } from "react";
import {
  Pagination,
  PaginationBar,
  PaginationDots,
  PaginationNext,
  PaginationCounter,
  PaginationPrevious,
  PaginationSeparator,
  PaginationAutoplayToggle,
} from "./index";

const SHOWCASE_SLIDES = [
  {
    title: "Spring Physics Tokens",
    caption: "Snappy zero-bounce transitions across interactive surfaces.",
    accent: "from-zinc-900 to-zinc-700",
  },
  {
    title: "Layered Surface Depth",
    caption: "Sidebar, background, and muted slots with crisp borders.",
    accent: "from-neutral-800 to-neutral-600",
  },
  {
    title: "Keyboard Roving Focus",
    caption: "Predictable arrow-key and tab navigation out of the box.",
    accent: "from-stone-800 to-stone-600",
  },
  {
    title: "Responsive Grid Rhythm",
    caption: "Adapts cleanly from compact mobile cards to desktop toolbars.",
    accent: "from-slate-800 to-slate-600",
  },
  {
    title: "Reduced Motion Respect",
    caption:
      "Automatically honors user motion preferences without layout jumps.",
    accent: "from-zinc-800 to-zinc-600",
  },
  {
    title: "Composable Primitives",
    caption: "Mix only the slots your workflow requires.",
    accent: "from-neutral-900 to-neutral-700",
  },
];

export default function CarouselPagination() {
  const [slide, setSlide] = useState(1);
  const [playing, setPlaying] = useState(false);

  const totalSlides = SHOWCASE_SLIDES.length;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setSlide((prev) => (prev >= totalSlides ? 1 : prev + 1));
    }, 2400);
    return () => window.clearInterval(id);
  }, [playing, totalSlides]);

  const current = SHOWCASE_SLIDES[slide - 1] ?? SHOWCASE_SLIDES[0];

  return (
    <div className="flex flex-col items-center gap-5 max-w-xl w-full">
      <div
        className={`flex flex-col justify-between bg-linear-to-br ${current.accent} p-5 text-white shadow-lg rounded-xl w-full min-h-36`}
      >
        <span className="text-xs font-medium text-white/75 tabular-nums">
          Slide {slide} of {totalSlides}
        </span>
        <div>
          <p className="text-base font-semibold">{current.title}</p>
          <p className="mt-1 text-xs text-white/80">{current.caption}</p>
        </div>
      </div>

      <Pagination
        page={slide}
        maxNum={totalSlides}
        onPageChange={setSlide}
        totalPages={totalSlides}
      >
        <PaginationBar className="gap-2">
          <PaginationAutoplayToggle
            playing={playing}
            onTogglePlay={() => setPlaying((v) => !v)}
          />
          <PaginationSeparator />
          <PaginationPrevious />
          <PaginationDots maxDots={totalSlides} />
          <PaginationNext />
          <PaginationCounter label="Slide" />
        </PaginationBar>
      </Pagination>
    </div>
  );
}
