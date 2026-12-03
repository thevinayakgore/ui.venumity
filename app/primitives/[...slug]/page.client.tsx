// app/primitives/[...slug]/page.client.tsx
"use client";
import { Badge } from "@/components/ui/badge";
import type { PrimitiveMdxMeta } from "./page";
import { toKebabCase } from "@/utils/slug-kebab";
import Usage from "@/components/site/content/usage";
import { useMemo, useEffect, useState } from "react";
import type { PropDefinition } from "@/types";
import Overview from "@/components/site/content/overview";
import PropsTable from "@/components/site/content/props-table";
import Installation from "@/components/site/content/installation";
import { MarkdownRenderer } from "@/components/site/common/markdown";
import type {
  PrimitiveItem,
  PrimitiveCategory,
  PrimitiveSubcategory,
} from "@/types/primitives";
import {
  getCached,
  buildCacheKey,
  cachedFetchJson,
} from "@/utils/source-cache";

interface Props {
  category: PrimitiveCategory;
  subcategory: PrimitiveSubcategory;
  mdxMeta?: PrimitiveMdxMeta;
  mdxBody?: string | null;
  usageCode?: string | null;
  propsData?: PropDefinition[];
  initialDemoCode?: string;
  initialSources?: Record<string, string>;
}

interface SourceResponse {
  code?: string;
  name?: string;
  path?: string;
}

type MdxSegment =
  | { type: "markdown"; content: string }
  | { type: "overview" }
  | { type: "installations" }
  | { type: "usage" }
  | { type: "examples" }
  | { type: "props" }
  | { type: "more-components" };

/* -------------------------------------------------------------------------- */
/*                                  Hooks                                      */
/* -------------------------------------------------------------------------- */

function readETagFromSession(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    return (JSON.parse(raw) as { etag: string }).etag ?? null;
  } catch {
    return null;
  }
}

function useVariantSource(item: PrimitiveItem | null, initialCode = "") {
  const [code, setCode] = useState(initialCode);

  useEffect(() => {
    if (!initialCode) return;
    const timer = setTimeout(() => {
      setCode(initialCode);
    }, 0);
    return () => {
      clearTimeout(timer);
    };
  }, [initialCode]);

  useEffect(() => {
    if (!item) return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const key = buildCacheKey("source", "primitives", item.filePath);
      const etag = readETagFromSession(key);

      const url = `/api/components?${new URLSearchParams({
        action: "primitive-source",
        filePath: item.filePath,
        registry: "primitives",
      })}`;

      const { data: fresh } = await cachedFetchJson<SourceResponse>(
        key,
        url,
        etag,
      );

      if (cancelled) return;

      if (fresh?.code) setCode(fresh.code);
      else {
        const hit = getCached<SourceResponse>(key, etag || "");
        if (hit?.code) setCode(hit.code);
      }
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [item]);

  return { code };
}

function useDemoSource(
  categorySlug: string | null,
  subcategorySlug: string | null,
  initialCode = "",
) {
  const [code, setCode] = useState(initialCode);

  useEffect(() => {
    if (!initialCode) return;
    const timer = setTimeout(() => {
      setCode(initialCode);
    }, 0);
    return () => {
      clearTimeout(timer);
    };
  }, [initialCode]);

  useEffect(() => {
    if (!categorySlug || !subcategorySlug) return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const key = buildCacheKey(
        "demo",
        "primitives",
        categorySlug,
        subcategorySlug,
      );
      const etag = readETagFromSession(key);

      const url = `/api/components?${new URLSearchParams({
        action: "primitive-demo",
        category: categorySlug,
        subcategory: subcategorySlug,
        demo: "demo",
        registry: "primitives",
      })}`;

      const { data: fresh } = await cachedFetchJson<SourceResponse>(
        key,
        url,
        etag,
      );

      if (cancelled) return;

      if (fresh?.code) setCode(fresh.code);
      else {
        const hit = getCached<SourceResponse>(key, etag || "");
        if (hit?.code) setCode(hit.code);
      }
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [categorySlug, subcategorySlug]);

  return { code };
}

/* -------------------------------------------------------------------------- */
/*                                MDX Parser                                  */
/* -------------------------------------------------------------------------- */

function parseMdxSegments(
  body: string,
  hasUsageCode: boolean,
  hasPropsData: boolean,
): MdxSegment[] {
  const markerRegex =
    /^\s*#(Overview|Installations?|Usage|Examples|Props|MoreComponents|MoreExamples)\s*$/gim;

  const segments: MdxSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = markerRegex.exec(body)) !== null) {
    const before = body.slice(lastIndex, match.index).trim();
    if (before) {
      segments.push({ type: "markdown", content: before });
    }

    const token = match[1].toLowerCase();
    if (token === "overview") {
      segments.push({ type: "overview" });
    } else if (token === "installation" || token === "installations") {
      segments.push({ type: "installations" });
    } else if (token === "usage") {
      if (hasUsageCode) {
        segments.push({ type: "usage" });
      }
    } else if (token === "examples") {
      segments.push({ type: "examples" });
    } else if (token === "props") {
      if (hasPropsData) {
        segments.push({ type: "props" });
      }
    } else if (token === "morecomponents" || token === "moreexamples") {
      segments.push({ type: "more-components" });
    }

    lastIndex = match.index + match[0].length;
  }

  const tail = body.slice(lastIndex).trim();
  if (tail) {
    segments.push({ type: "markdown", content: tail });
  }

  return segments;
}

/* -------------------------------------------------------------------------- */
/*                                Sub-blocks                                   */
/* -------------------------------------------------------------------------- */

function ExampleBlock({
  item,
  category,
  subcategory,
  initialCode = "",
}: {
  item: PrimitiveItem;
  category: PrimitiveCategory;
  subcategory: PrimitiveSubcategory;
  initialCode?: string;
}) {
  const { code } = useVariantSource(item, initialCode);

  return (
    <div id={item.slug} className="scroll-mt-24 flex flex-col gap-4 w-full">
      <h3 className="text-xl md:text-2xl font-medium tracking-tight md:px-3">
        {item.itemName}
      </h3>
      <Overview
        hideTitle
        code={code}
        source="primitives"
        title={item.itemName}
        itemName={item.itemName}
        component={item.itemName}
        componentName={category.slug}
        subcategory={subcategory.slug}
        previewComponentName={item.slug}
        githubUsername={item.githubUsername}
        slugPath={`${category.slug}/${subcategory.slug}/${item.slug}`}
      />
    </div>
  );
}

function MoreExampleBlock({
  fileName,
  category,
  subcategory,
  initialCode = "",
}: {
  fileName: string;
  category: PrimitiveCategory;
  subcategory: PrimitiveSubcategory;
  initialCode?: string;
}) {
  const slug = toKebabCase(fileName);
  const fakeItem: PrimitiveItem = useMemo(
    () => ({
      itemName: fileName
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),
      slug,
      category: category.slug,
      subcategory: subcategory.slug,
      filePath: `${category.slug}/${subcategory.slug}/${slug}.tsx`,
      folderPath: `${category.slug}/${subcategory.slug}`,
    }),
    [fileName, slug, category.slug, subcategory.slug],
  );

  const { code } = useVariantSource(fakeItem, initialCode);

  return (
    <div id={slug} className="scroll-mt-24 flex flex-col gap-4 w-full">
      <h3 className="text-xl md:text-2xl font-medium tracking-tight md:px-3">
        {fakeItem.itemName}
      </h3>
      <Overview
        hideTitle
        code={code}
        source="primitives"
        title={fakeItem.itemName}
        previewComponentName={slug}
        itemName={fakeItem.itemName}
        componentName={category.slug}
        component={fakeItem.itemName}
        subcategory={subcategory.slug}
        slugPath={`${category.slug}/${subcategory.slug}/${slug}`}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Page                                       */
/* -------------------------------------------------------------------------- */

export default function PageClient({
  category,
  subcategory,
  mdxMeta,
  mdxBody,
  usageCode,
  propsData = [],
  initialDemoCode = "",
  initialSources = {},
}: Props) {
  const primaryItem = subcategory.items[0];
  const demo = useDemoSource(category.slug, subcategory.slug, initialDemoCode);

  const primaryItemFiles = useMemo(() => {
    if (!primaryItem) return undefined;
    const content = initialSources[primaryItem.slug];
    if (!content) return undefined;
    return [{ path: `${primaryItem.slug}.tsx`, content }];
  }, [primaryItem, initialSources]);

  const examples = useMemo(() => subcategory.items, [subcategory.items]);
  const moreExamples = subcategory.moreExamples ?? [];

  const pageTitle = mdxMeta?.title || subcategory.name;
  const pageDescription = mdxMeta?.description || subcategory.description;
  const pageTags = mdxMeta?.tags || subcategory.tags || [];

  const segments = useMemo<MdxSegment[]>(() => {
    if (mdxBody && mdxBody.trim().length > 0) {
      return parseMdxSegments(
        mdxBody,
        Boolean(usageCode),
        propsData.length > 0,
      );
    }
    return [
      { type: "overview" },
      { type: "installations" },
      ...(usageCode ? [{ type: "usage" as const }] : []),
      { type: "examples" },
      ...(propsData.length > 0 ? [{ type: "props" as const }] : []),
      { type: "more-components" },
    ];
  }, [mdxBody, usageCode, propsData.length]);

  return (
    <section className="tracking-wide pb-3 sm:pb-5 md:pb-10 w-full">
      <header className="mb-5 md:px-3 w-full">
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-none">
          {pageTitle}
        </h1>

        {pageDescription && (
          <p className="text-sm md:text-base text-muted-foreground mt-3 max-w-3xl">
            {pageDescription}
          </p>
        )}

        {pageTags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {pageTags.map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="h-7! px-3! text-xs capitalize bg-foreground/5 text-foreground/80 font-medium rounded-sm"
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </header>

      {segments.map((segment, index) => {
        if (segment.type === "markdown") {
          return (
            <section
              key={`md-${index}`}
              className="mb-5 md:mb-10 md:px-3 w-full"
            >
              <MarkdownRenderer content={segment.content} showHeader={false} />
            </section>
          );
        }

        if (segment.type === "overview" && primaryItem) {
          return (
            <section key={`overview-${index}`} className="mb-5 md:mb-10 w-full">
              <Overview
                code={demo.code}
                source="primitives"
                previewComponentName="demo"
                componentName={category.slug}
                subcategory={subcategory.slug}
                itemName={primaryItem.itemName}
                component={primaryItem.itemName}
                githubUsername={primaryItem.githubUsername}
                slugPath={`${category.slug}/${subcategory.slug}/${primaryItem.slug}`}
              />
            </section>
          );
        }

        if (segment.type === "installations" && primaryItem) {
          return (
            <section key={`install-${index}`} className="mb-5 md:mb-10 w-full">
              <Installation
                subcategorySlug={subcategory.slug}
                filePath={primaryItem.filePath}
                registry="primitives"
                itemFiles={primaryItemFiles}
              />
            </section>
          );
        }

        if (segment.type === "usage" && usageCode) {
          return (
            <section key={`usage-${index}`} className="mb-5 md:mb-10 w-full">
              <Usage
                code={usageCode}
                categorySlug={category.slug}
                subcategorySlug={subcategory.slug}
              />
            </section>
          );
        }

        if (segment.type === "examples" && examples.length > 0) {
          return (
            <section
              key={`examples-${index}`}
              className="mb-5 md:mb-10 flex flex-col gap-5 w-full"
            >
              <header className="md:px-3">
                <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
                  Examples
                </h2>
                <p className="text-sm md:text-base text-muted-foreground mt-1">
                  All {pageTitle.toLowerCase()} variants from this collection.
                </p>
              </header>
              <div className="flex flex-col gap-5 md:gap-10 w-full">
                {examples.map((ex) => (
                  <ExampleBlock
                    key={ex.slug}
                    item={ex}
                    category={category}
                    subcategory={subcategory}
                    initialCode={initialSources[ex.slug] || ""}
                  />
                ))}
              </div>
            </section>
          );
        }

        if (segment.type === "props" && propsData.length > 0) {
          return (
            <section
              key={`props-${index}`}
              className="mb-5 md:mb-10 flex flex-col gap-5 w-full"
            >
              <header className="md:px-3">
                <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
                  Props
                </h2>
                <p className="flex items-center gap-1.5 mt-1 text-sm text-foreground/50 md:text-base">
                  All available props across every{" "}
                  <span className="px-1.5 pb-0.5 bg-foreground/10 text-foreground font-medium rounded-sm">
                    {pageTitle}
                  </span>{" "}
                  variant.
                </p>
              </header>
              <PropsTable props={propsData} />
            </section>
          );
        }

        if (segment.type === "more-components") {
          return (
            <section
              key={`more-${index}`}
              className="my-5 md:my-10 flex flex-col gap-5 w-full"
            >
              <header className="md:px-3">
                <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
                  More Components
                </h2>
                <p className="flex items-center gap-1.5 mt-1 text-sm text-foreground/50 md:text-base">
                  Additional useful{" "}
                  <span className="px-1.5 pb-0.5 bg-foreground/10 text-foreground font-medium rounded-sm">
                    {pageTitle}
                  </span>{" "}
                  examples.
                </p>
              </header>
              {moreExamples.length > 0 ? (
                <div className="flex flex-col gap-5 md:gap-10 w-full">
                  {moreExamples.map((f) => {
                    const slug = toKebabCase(f);
                    return (
                      <MoreExampleBlock
                        key={f}
                        fileName={f}
                        category={category}
                        subcategory={subcategory}
                        initialCode={initialSources[slug] || ""}
                      />
                    );
                  })}
                </div>
              ) : (
                <p className="md:px-3 text-sm text-muted-foreground">
                  No additional examples yet.
                </p>
              )}
            </section>
          );
        }

        return null;
      })}
    </section>
  );
}
