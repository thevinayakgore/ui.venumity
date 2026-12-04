// components/site/navigations/footer.tsx
"use client";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import Icons from "../common/icons";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { toKebabCase } from "@/utils/slug-kebab";
import { RESOURCES } from "@/registry/resources";
import { PRIMITIVES } from "@/registry/primitives";
import { COMPONENTS } from "@/registry/components";
import Shimmer from "@/components/utility/shimmer";
import { Separator } from "@/components/ui/separator";
import { ThreeDMarquee } from "@/components/ui/3d-marquee";
import { GridLineVertical } from "@/components/utility/grid-lines";
import { insetButtonVariants } from "@/components/ui/inset-button";
import {
  handle,
  website,
  username,
  devWebsite,
  mainWebsite,
  toolsWebsite,
} from "@/lib/brand";
import {
  Globe,
  Scale,
  HatGlasses,
  ArrowUpRight,
  ChevronsRight,
  HeartHandshake,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const UI_BASE = (website || "https://ui.venumity.com").replace(/\/+$/, "");
const THUMBNAILS_API = `${UI_BASE}/api/thumbnails`;
const THUMBNAILS_CACHE_KEY = "venumity:thumbnails:v1";

interface ThumbnailsApiResponse {
  total?: number;
  thumbnails?: string[];
  names?: string[];
}

function normalizeThumbnailUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";

  if (/^https?:\/\/localhost:\d+/i.test(trimmed)) {
    return trimmed.replace(/^https?:\/\/localhost:\d+/i, UI_BASE);
  }

  if (trimmed.startsWith("/")) {
    return `${UI_BASE}${trimmed}`;
  }

  return trimmed;
}

function readCachedThumbnails(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(THUMBNAILS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { urls?: unknown };
    if (!Array.isArray(parsed.urls)) return [];
    return parsed.urls.filter(
      (u): u is string => typeof u === "string" && u.length > 0,
    );
  } catch {
    return [];
  }
}

function writeCachedThumbnails(urls: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      THUMBNAILS_CACHE_KEY,
      JSON.stringify({ urls, updatedAt: Date.now() }),
    );
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function areArraysEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function shuffleImages(images: string[]) {
  const shuffled = [...images];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

async function fetchThumbnailsFromApi(): Promise<string[]> {
  try {
    const res = await fetch(THUMBNAILS_API, {
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = (await res.json()) as ThumbnailsApiResponse;
    const rawUrls =
      Array.isArray(data.thumbnails) && data.thumbnails.length > 0
        ? data.thumbnails
        : (data.names ?? []).map(
            (name) => `${UI_BASE}/thumbnails/${encodeURIComponent(name)}.webp`,
          );

    const unique = new Set<string>();
    for (const raw of rawUrls) {
      if (typeof raw !== "string") continue;
      const normalized = normalizeThumbnailUrl(raw);
      if (normalized) {
        unique.add(normalized);
      }
    }

    return Array.from(unique);
  } catch (err) {
    console.warn("[footer] Failed to fetch thumbnails from API:", err);
    return [];
  }
}

// ── BottomFooter (unchanged) ───────────────────────────────
export const BottomFooter = () => {
  return (
    <div className="relative z-50 flex items-start justify-start py-1.5 md:py-4 lg:py-0 px-2.5 text-[0.7rem] sm:text-xs font-medium md:font-semibold overflow-hidden w-full lg:h-10">
      <div className="flex flex-col lg:flex-row items-center lg:justify-between gap-1.25 lg:gap-4 leading-none text-foreground/50 w-full h-full">
        <div className="flex items-center whitespace-nowrap">
          © {new Date().getFullYear()} Venumity
          <Separator
            orientation="vertical"
            className="mx-2 lg:mx-3 bg-foreground/30 min-h-4! lg:min-h-5!"
          />
          All rights reserved
        </div>
        <div className="hidden lg:block p-5 w-fit h-full">
          <div className="absolute inset-0 left-1/2 -translate-x-1/2 z-0 rotate-10 bg-background border-x-[0.8px] border-foreground/12 scale-250 w-30 h-full" />
          <div className="relative z-10 mr-4 flex items-center justify-center m-auto w-fit h-full">
            <Icons
              includeSocial
              iconClassName="opacity-40 hover:opacity-100 transition-all duration-300"
            />
          </div>
        </div>
        <div>
          Building in public at{" "}
          <Link
            href={handle}
            target="_blank"
            className="text-primary hover:underline"
          >
            @{username}
          </Link>
        </div>
      </div>
    </div>
  );
};

// ── Footer ─────────────────────────────────────────────────
export default function Footer() {
  const pathname = usePathname();
  const [baseImages, setBaseImages] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function syncThumbnails() {
      await Promise.resolve();
      if (cancelled) return;
      const cached = readCachedThumbnails();
      if (cached.length > 0) {
        setBaseImages(cached);
        setImages(cached);
      }
      const fresh = await fetchThumbnailsFromApi();
      if (cancelled || fresh.length === 0) return;
      if (!areArraysEqual(cached, fresh)) {
        writeCachedThumbnails(fresh);
        setBaseImages(fresh);
        setImages(fresh);
      }
    }
    void syncThumbnails();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (baseImages.length === 0) return;
    const interval = setInterval(() => {
      setImages(shuffleImages(baseImages));
    }, 10000);
    return () => clearInterval(interval);
  }, [baseImages]);

  if (
    pathname?.startsWith("/404") ||
    pathname?.startsWith("/docs") ||
    pathname?.startsWith("/preview") ||
    pathname?.startsWith("/not-found") ||
    pathname?.startsWith("/resources") ||
    pathname?.startsWith("/changelog") ||
    pathname?.startsWith("/primitives") ||
    pathname?.startsWith("/components") ||
    pathname?.startsWith("/thumbnails") ||
    pathname?.startsWith("/contributors")
  )
    return null;

  // ── COMPONENTS: flatten subcategories ───────────────────
  const allComponentSubs = COMPONENTS.flatMap((category) =>
    category.subcategories.map((sub) => ({
      categoryName: category.name,
      ...sub,
    })),
  );

  const compChunkSize = Math.ceil(allComponentSubs.length / 2);
  const firstHalfComponents = allComponentSubs.slice(0, compChunkSize);
  const secondHalfComponents = allComponentSubs.slice(compChunkSize);

  // ── PRIMITIVES: flatten subcategories ───────────────────
  const allPrimitiveSubs = PRIMITIVES.flatMap((category) =>
    category.subcategories.map((sub) => ({
      categoryName: category.name,
      ...sub,
    })),
  );

  const primChunkSize = Math.ceil(allPrimitiveSubs.length / 2);
  const firstHalfPrimitives = allPrimitiveSubs.slice(0, primChunkSize);
  const secondHalfPrimitives = allPrimitiveSubs.slice(primChunkSize);

  // ── RESOURCES: flatten categories ───────────────────
  const resourcePages = RESOURCES.flatMap((category) =>
    category.pages.map((page) => ({
      categorySlug: category.slug,
      title: page.title,
    })),
  );

  const resourceChunkSize = Math.ceil(resourcePages.length / 2);
  const firstHalfResources = resourcePages.slice(0, resourceChunkSize);
  const secondHalfResources = resourcePages.slice(resourceChunkSize);

  return (
    <footer className="px-3 py-5 sm:px-5 md:p-10 lg:pt-20 w-full">
      <div className="bg-foreground/5 border shadow-xl/5 rounded-2xl md:rounded-3xl lg:rounded-[2rem] m-auto max-w-400 overflow-hidden">
        <div className="lg:p-3 w-full">
          {/* 3D Morquee Banner */}
          <section className="relative lg:border rounded-2xl lg:rounded-3xl overflow-hidden w-full lg:min-h-150">
            {images.length > 0 && (
              <ThreeDMarquee
                className="hidden lg:block pointer-events-none absolute inset-0 bg-background! h-full w-full"
                images={images}
              />
            )}
            <div className="lg:absolute lg:inset-0 z-20 flex items-center lg:m-auto p-3 lg:bg-white/15 lg:backdrop-blur-md rounded-[2rem] w-fit h-fit">
              <div className="flex flex-col items-center lg:m-auto sm:gap-3 lg:gap-5 p-1 lg:p-5 xl:p-10 lg:bg-background lg:text-foreground rounded-2xl xl:rounded-4xl lg:shadow-xl/30 max-w-270 w-full h-full">
                <div className="relative flex flex-col lg:flex-row items-start justify-between gap-4 lg:gap-5 xl:gap-10 m-auto w-full">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 md:gap-5 lg:gap-7 w-full">
                    <div className="relative shrink-0 p-1.5 lg:p-2 shadow-lg/10 rounded-[0.8rem] md:rounded-[1.2rem] lg:rounded-[1.6rem] overflow-hidden min-w-15 md:min-w-20 lg:min-w-27 h-15 md:h-24 lg:h-33">
                      <Image
                        src="/brand-logo.webp"
                        alt="logo"
                        width={2000}
                        height={2000}
                        unoptimized
                        className="relative z-20 transform-gpu border-2 lg:border-4 border-white rounded-[0.6rem] md:rounded-[0.8rem] lg:rounded-[1.3rem] w-full h-full"
                      />
                      <motion.span
                        animate={{
                          rotate: [0, 360],
                          background: [
                            "linear-gradient(to top left, #f97316, transparent)",
                            "linear-gradient(to top left, #ef4444, transparent)",
                            "linear-gradient(to top left, #ec4899, transparent)",
                            "linear-gradient(to top left, #a855f7, transparent)",
                            "linear-gradient(to top left, #6366f1, transparent)",
                            "linear-gradient(to top left, #3b82f6, transparent)",
                            "linear-gradient(to top left, #06b6d4, transparent)",
                            "linear-gradient(to top left, #14b8a6, transparent)",
                            "linear-gradient(to top left, #22c55e, transparent)",
                            "linear-gradient(to top left, #84cc16, transparent)",
                            "linear-gradient(to top left, #eab308, transparent)",
                            "linear-gradient(to top left, #f59e0b, transparent)",
                          ],
                        }}
                        transition={{
                          rotate: {
                            duration: 3,
                            repeat: Infinity,
                            ease: "linear",
                          },
                          background: {
                            duration: 12,
                            repeat: Infinity,
                            ease: "linear",
                          },
                        }}
                        className="absolute inset-0 z-0 scale-[1.5] w-full h-full"
                      />
                    </div>
                    <h2 className="stackSans text-2xl md:text-3xl lg:text-4xl leading-none">
                      <span>
                        Let&apos;s build, share & improve{" "}
                        <br className="hidden sm:block" /> this open-source{" "}
                        <br className="hidden md:block" /> together
                      </span>{" "}
                      🙌🏻 🎉
                    </h2>
                  </div>

                  <div className="xl:absolute -top-5 -right-5 flex items-center gap-2.5">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Icons
                          names={["github"]}
                          href="https://github.com/thevinayakgore/ui.venumity"
                          iconClassName="p-2 size-10 md:size-10.5 bg-foreground text-secondary hover:shadow-lg shadow-foreground/30 transition-all duration-500 rounded-md"
                        />
                      </TooltipTrigger>
                      <TooltipContent className="font-semibold!">
                        <p>Contribute & Star</p>
                      </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Link
                          href="/components"
                          className={insetButtonVariants(
                            "relative group/btn text-sm md:text-base px-3 hover:shadow-lg shadow-primary/50 duration-500 overflow-hidden",
                            "lg",
                          )}
                        >
                          <Globe className="size-5 md:size-6 stroke-[1.5px] animate-spin" />
                          Components
                          <ChevronsRight className="size-5 md:size-6 group-hover/btn:translate-x-1.5 transition-all duration-500" />
                          <Shimmer className="via-white/60 w-25" />
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent className="font-semibold!">
                        <p>Use & Share to Community</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>
                <p className="hidden md:block text-sm lg:text-base text-muted-foreground md:text-foreground/60 tracking-wide md:leading-snug w-full">
                  Discover beautifully crafted components built for developers
                  who care about clean design, smooth interactions and modern
                  user experiences. Copy, customize and launch stunning
                  interfaces faster with reusable UI blocks, animations &
                  layouts.
                </p>
              </div>
            </div>
          </section>

          {/* Link Columns */}
          <section className="relative grid grid-cols-2 lg:grid-cols-3 items-start justify-center m-auto gap-5 p-5 md:p-0 lg:my-3 font-medium bg-background border-y lg:border border-foreground/15 shadow-xl/5 rounded-2xl lg:rounded-3xl overflow-hidden w-full">
            {/* ── PRIMITIVES ────────────────────────────────────── */}
            <div className="flex flex-col items-start md:justify-center md:mx-auto gap-3 p-1 sm:p-5 md:p-8 w-full">
              <p className="text-sm sm:text-base w-fit">Primitives</p>
              <div className="flex flex-col sm:flex-row items-start gap-5 md:gap-10 lg:gap-15 w-full">
                <ul className="space-y-1 sm:space-y-1.5 w-full">
                  {firstHalfPrimitives.map((sub) => (
                    <FooterLink
                      key={`${sub.categoryName}-${sub.name}`}
                      href={`/primitives/${toKebabCase(sub.categoryName)}/${toKebabCase(sub.name)}`}
                    >
                      {sub.name}
                    </FooterLink>
                  ))}
                </ul>
                <ul className="space-y-1 sm:space-y-1.5 w-full">
                  {secondHalfPrimitives.map((sub) => (
                    <FooterLink
                      key={`${sub.categoryName}-${sub.name}`}
                      href={`/primitives/${toKebabCase(sub.categoryName)}/${toKebabCase(sub.name)}`}
                    >
                      {sub.name}
                    </FooterLink>
                  ))}
                </ul>
              </div>
            </div>

            <GridLineVertical className="hidden lg:block top-1/2 -translate-y-1/2 left-[33%] h-full" />

            {/* ── COMPONENTS ───────────────────────────────────── */}
            <div className="flex flex-col items-start md:justify-center md:mx-auto gap-3 p-1 sm:p-5 md:p-8 w-full">
              <p className="text-sm sm:text-base w-fit">Components</p>
              <div className="flex flex-col sm:flex-row items-start gap-5 md:gap-10 lg:gap-15 w-full">
                <ul className="space-y-1 sm:space-y-1.5 w-full">
                  {firstHalfComponents.map((sub) => (
                    <FooterLink
                      key={`${sub.categoryName}-${sub.name}`}
                      href={`/components/${toKebabCase(sub.categoryName)}/${toKebabCase(sub.name)}`}
                    >
                      {sub.name}
                    </FooterLink>
                  ))}
                </ul>
                <ul className="space-y-1 sm:space-y-1.5 w-full">
                  {secondHalfComponents.map((sub) => (
                    <FooterLink
                      key={`${sub.categoryName}-${sub.name}`}
                      href={`/components/${toKebabCase(sub.categoryName)}/${toKebabCase(sub.name)}`}
                    >
                      {sub.name}
                    </FooterLink>
                  ))}
                </ul>
              </div>
            </div>

            <GridLineVertical className="hidden lg:block top-1/2 -translate-y-1/2 right-[33%] h-full" />

            {/* ── RESOURCES ───────────────────────────────────── */}
            <div className="flex flex-col items-start md:justify-center md:mx-auto gap-3 p-1 sm:p-5 md:p-8 w-full">
              <p className="text-sm sm:text-base w-fit">Resources</p>

              <div className="flex flex-col sm:flex-row items-start gap-5 md:gap-10 lg:gap-15 w-full">
                <ul className="space-y-1 sm:space-y-1.5 w-full">
                  {firstHalfResources.map((page) => (
                    <FooterLink
                      key={`${page.categorySlug}-${page.title}`}
                      href={`/resources/${page.categorySlug}/${toKebabCase(page.title)}`}
                    >
                      {page.title}
                    </FooterLink>
                  ))}
                </ul>

                <ul className="space-y-1 sm:space-y-1.5 w-full">
                  {secondHalfResources.map((page) => (
                    <FooterLink
                      key={`${page.categorySlug}-${page.title}`}
                      href={`/resources/${page.categorySlug}/${toKebabCase(page.title)}`}
                    >
                      {page.title}
                    </FooterLink>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <div className="relative flex items-start justify-between gap-3 p-2 lg:p-0 w-full">
            <div className="z-20 flex flex-col items-center md:items-end justify-center md:justify-end gap-3 w-full">
              <div className="flex flex-col gap-5 p-1 md:pl-3 lg:pl-5 w-full">
                <p className="font-mono text-xs md:text-sm text-muted-foreground font-normal tracking-wide leading-tight whitespace-pre-wrap w-full">
                  ☘️ The best way to learn is to build and the best way to build
                  is with tools that empower rather than overwhelm...
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 md:gap-5 font-semibold list-none w-full">
                  <Link
                    href={mainWebsite}
                    target="_blank"
                    className="flex items-center gap-1.5 text-sm underline underline-offset-2 text-foreground/50 hover:text-primary"
                  >
                    Venumity
                    <ArrowUpRight className="size-4" />
                  </Link>
                  <Link
                    href={devWebsite}
                    target="_blank"
                    className="flex items-center gap-1.5 text-sm underline underline-offset-2 text-foreground/50 hover:text-primary"
                  >
                    Venumity Dev
                    <ArrowUpRight className="size-4" />
                  </Link>
                  <Link
                    href={toolsWebsite}
                    target="_blank"
                    className="flex items-center gap-1.5 text-sm underline underline-offset-2 text-foreground/50 hover:text-primary"
                  >
                    Venumity Tools
                    <ArrowUpRight className="size-4" />
                  </Link>
                </div>
              </div>
              <div className="flex flex-col items-end justify-end gap-3 p-2 sm:p-3 bg-background/60 backdrop-blur-[2px] border border-foreground/20 font-medium list-none sm:ml-auto rounded-xl md:rounded-2xl lg:rounded-[1.35rem] w-fit">
                <div className="flex flex-wrap items-center justify-center md:justify-between gap-2 md:gap-1.5 w-full">
                  <Link
                    href="/legal/privacy"
                    className={insetButtonVariants(
                      "flex items-center gap-1 sm:gap-1.5 text-xs md:text-sm text-white! shadow-md shadow-primary/30 rounded-lg",
                    )}
                  >
                    <HatGlasses className="size-3 sm:size-4" />
                    Privacy
                  </Link>
                  <Link
                    href="/legal/terms"
                    className={insetButtonVariants(
                      "flex items-center gap-1 sm:gap-1.5 text-xs md:text-sm text-white! shadow-md shadow-primary/30 rounded-lg",
                    )}
                  >
                    <HeartHandshake className="size-3 sm:size-4" />
                    Terms
                  </Link>
                  <Link
                    href="/legal/license"
                    className={insetButtonVariants(
                      "flex items-center gap-1 sm:gap-1.5 text-xs md:text-sm text-white! shadow-md shadow-primary/30 rounded-lg",
                    )}
                  >
                    <Scale className="size-3 sm:size-4" />
                    License
                  </Link>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs font-medium text-muted-foreground w-full">
                  <Link href="/robots.txt" className="hover:text-primary">
                    robots.txt
                  </Link>
                  <Link href="/agent-index.json" className="hover:text-primary">
                    agent-index.json
                  </Link>
                  <Link href="/llms.txt" className="hover:text-primary">
                    llms.txt
                  </Link>
                  <Link href="/sitemap.xml" className="hover:text-primary">
                    sitemap.xml
                  </Link>
                </div>
              </div>
            </div>

            <p className="absolute -bottom-1/3 left-5 hidden lg:flex items-center uppercase lg:text-9xl font-extrabold text-foreground/5 tracking-wide">
              Venumity
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

type FooterLinkProps = {
  href: string;
  children: React.ReactNode;
  external?: boolean;
  className?: string;
};

function FooterLink({ href, children, external, className }: FooterLinkProps) {
  if (external) {
    return (
      <li>
        <Link
          href={href}
          target="_blank"
          rel="noreferrer"
          className={cn(
            "flex items-center gap-1 sm:gap-1.5 text-xs md:text-sm text-foreground/50 hover:text-foreground tracking-wide line-clamp-1 w-fit",
            className,
          )}
        >
          {children}
        </Link>
      </li>
    );
  }

  return (
    <li>
      <Link
        href={href}
        className={cn(
          "flex items-center gap-1 sm:gap-1.5 text-xs md:text-sm text-foreground/50 hover:text-foreground tracking-wide line-clamp-1 w-fit",
          className,
        )}
      >
        {children}
      </Link>
    </li>
  );
}
