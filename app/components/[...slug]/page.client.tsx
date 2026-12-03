// app/components/[...slug]/page.client.tsx
"use client";
import { Badge } from "@/components/ui/badge";
import type { PropDefinition } from "@/types";
import { toKebabCase } from "@/utils/slug-kebab";
import Usage from "@/components/site/content/usage";
import { useEffect, useMemo, useState } from "react";
import Overview from "@/components/site/content/overview";
import PropsTable from "@/components/site/content/props-table";
import type { ComponentMdxMeta, ServerItemFile } from "./page";
import Installation from "@/components/site/content/installation";
import { MarkdownRenderer } from "@/components/site/common/markdown";
import type {
  ComponentItem,
  ComponentCategory,
  ComponentSubcategory,
} from "@/types/components";
import {
  getCached,
  buildCacheKey,
  cachedFetchJson,
} from "@/utils/source-cache";

interface Props {
  category: ComponentCategory;
  subcategory: ComponentSubcategory;
  mdxMeta?: ComponentMdxMeta;
  mdxBody?: string | null;
  usageCode?: string | null;
  propsData?: PropDefinition[];
  initialDemoCode?: string;
  initialSources?: Record<string, string>;
  itemFilesMap?: Record<string, ServerItemFile[]>;
  multiFileSlugs?: string[];
  hasSubcategoryEntryFile?: boolean;
}

interface SourceResponse {
  code?: string;
  name?: string;
  path?: string;
}

interface ItemFiles {
  kind: "multi" | "single";
  entry: string;
  entryCode: string;
  files: { path: string; content: string }[];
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

function useVariantSource(item: ComponentItem | null, initialCode = "") {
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
    if (!item || item.kind !== "variant") return;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const key = buildCacheKey("source", "components", item.filePath);
      const etag = readETagFromSession(key);
      const url = `/api/components?${new URLSearchParams({
        action: "primitive-source",
        filePath: item.filePath,
        registry: "components",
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
        "components",
        categorySlug,
        subcategorySlug,
      );
      const etag = readETagFromSession(key);
      const url = `/api/components?${new URLSearchParams({
        action: "primitive-demo",
        category: categorySlug,
        subcategory: subcategorySlug,
        demo: "demo",
        registry: "components",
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

function useItemFiles(
  categorySlug: string | null,
  subcategorySlug: string | null,
  itemSlug: string | null,
  initialFiles?: ServerItemFile[],
) {
  const initialEntry = initialFiles?.[0];
  const [data, setData] = useState<ItemFiles | null>(
    initialFiles && initialFiles.length > 0
      ? {
          kind: initialFiles.length > 1 ? "multi" : "single",
          entry: initialEntry?.path || `${itemSlug || "index"}.tsx`,
          entryCode: initialEntry?.content || "",
          files: initialFiles,
        }
      : null,
  );

  useEffect(() => {
    if (!initialFiles || initialFiles.length === 0 || !itemSlug) return;
    const timer = setTimeout(() => {
      const first = initialFiles[0];
      setData((prev) =>
        prev
          ? prev
          : {
              kind: initialFiles.length > 1 ? "multi" : "single",
              entry: first?.path || `${itemSlug}.tsx`,
              entryCode: first?.content || "",
              files: initialFiles,
            },
      );
    }, 0);
    return () => {
      clearTimeout(timer);
    };
  }, [initialFiles, itemSlug]);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      if (!categorySlug || !subcategorySlug || !itemSlug) return;
      const key = buildCacheKey(
        "item-files",
        "components",
        categorySlug,
        subcategorySlug,
        itemSlug,
      );
      const etag = readETagFromSession(key);
      const url = `/api/components?${new URLSearchParams({
        action: "item-files",
        registry: "components",
        category: categorySlug,
        subcategory: subcategorySlug,
        item: itemSlug,
      })}`;
      const { data: fresh } = await cachedFetchJson<ItemFiles>(key, url, etag);
      if (cancelled) return;
      if (fresh) setData(fresh);
      else {
        const hit = getCached<ItemFiles>(key, etag || "");
        if (hit) setData(hit);
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [categorySlug, subcategorySlug, itemSlug]);

  return { data };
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

function VariantExampleBlock({
  item,
  category,
  subcategory,
  initialCode = "",
  initialFiles,
  isMultiFile = false,
}: {
  item: ComponentItem;
  category: ComponentCategory;
  subcategory: ComponentSubcategory;
  initialCode?: string;
  initialFiles?: ServerItemFile[];
  isMultiFile?: boolean;
}) {
  const { code } = useVariantSource(item, initialCode);
  const { data } = useItemFiles(
    isMultiFile ? category.slug : null,
    isMultiFile ? subcategory.slug : null,
    isMultiFile ? item.slug : null,
    initialFiles,
  );

  const effectiveCode = data?.entryCode || code || initialCode || "";
  const resolvedFiles = data?.files || initialFiles;
  const showMultiInstall = Boolean(
    isMultiFile ||
    data?.kind === "multi" ||
    (resolvedFiles && resolvedFiles.length > 1),
  );

  return (
    <div id={item.slug} className="scroll-mt-24 flex flex-col gap-4 w-full">
      <h3 className="text-xl md:text-2xl font-medium tracking-tight md:px-3">
        {item.itemName}
      </h3>
      <Overview
        hideTitle
        code={effectiveCode}
        source="components"
        cliSlug={item.slug}
        title={item.itemName}
        itemName={item.itemName}
        component={item.itemName}
        componentName={category.slug}
        subcategory={subcategory.slug}
        previewComponentName={item.slug}
        githubUsername={item.githubUsername}
        slugPath={`${category.slug}/${subcategory.slug}/${item.slug}`}
      />
      {showMultiInstall && resolvedFiles && resolvedFiles.length > 0 && (
        <Installation
          subcategorySlug={item.slug}
          filePath={`${category.slug}/${subcategory.slug}/${item.slug}/index.tsx`}
          registry="components"
          itemFiles={resolvedFiles}
        />
      )}
    </div>
  );
}

function MultiItemBlock({
  item,
  category,
  subcategory,
  initialFiles,
}: {
  item: ComponentItem;
  category: ComponentCategory;
  subcategory: ComponentSubcategory;
  initialFiles?: ServerItemFile[];
}) {
  const { data } = useItemFiles(
    category.slug,
    subcategory.slug,
    item.slug,
    initialFiles,
  );
  const entryCode = data?.entryCode || initialFiles?.[0]?.content || "";
  const isSingleFile =
    data?.kind === "single" || (!data && (initialFiles?.length ?? 0) <= 1);
  const isMultiFile = data?.kind === "multi" || (initialFiles?.length ?? 0) > 1;
  const cliSlug = isSingleFile ? item.slug : item.slug;
  const resolvedFiles = data?.files || initialFiles;

  return (
    <div id={item.slug} className="scroll-mt-24 flex flex-col gap-4 w-full">
      <h3 className="text-xl md:text-2xl font-medium tracking-tight md:px-3">
        {item.itemName}
      </h3>
      <Overview
        code={entryCode}
        cliSlug={cliSlug}
        source="components"
        title={item.itemName}
        itemName={item.itemName}
        component={item.itemName}
        componentName={category.slug}
        subcategory={subcategory.slug}
        previewComponentName={item.slug}
        githubUsername={item.githubUsername}
        slugPath={`${category.slug}/${subcategory.slug}/${item.slug}`}
      />
      {isMultiFile && resolvedFiles && resolvedFiles.length > 0 && (
        <Installation
          subcategorySlug={item.slug}
          filePath={`${category.slug}/${subcategory.slug}/${item.slug}/index.tsx`}
          registry="components"
          itemFiles={resolvedFiles}
        />
      )}
    </div>
  );
}

function MoreExampleBlock({
  fileName,
  category,
  subcategory,
  initialCode = "",
  initialFiles,
  isMultiFile = false,
}: {
  fileName: string;
  category: ComponentCategory;
  subcategory: ComponentSubcategory;
  initialCode?: string;
  initialFiles?: ServerItemFile[];
  isMultiFile?: boolean;
}) {
  const slug = toKebabCase(fileName);
  const fakeItem: ComponentItem = useMemo(
    () => ({
      itemName: fileName
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),
      slug,
      category: category.slug,
      subcategory: subcategory.slug,
      kind: "variant",
      filePath: `${category.slug}/${subcategory.slug}/${slug}.tsx`,
      folderPath: `${category.slug}/${subcategory.slug}`,
    }),
    [fileName, slug, category.slug, subcategory.slug],
  );
  const { code } = useVariantSource(fakeItem, initialCode);
  const resolvedFiles = initialFiles;

  return (
    <div id={slug} className="scroll-mt-24 flex flex-col gap-4 w-full">
      <h3 className="text-xl md:text-2xl font-medium tracking-tight md:px-3">
        {fakeItem.itemName}
      </h3>
      <Overview
        hideTitle
        code={code}
        cliSlug={slug}
        source="components"
        title={fakeItem.itemName}
        previewComponentName={slug}
        itemName={fakeItem.itemName}
        componentName={category.slug}
        component={fakeItem.itemName}
        subcategory={subcategory.slug}
        slugPath={`${category.slug}/${subcategory.slug}/${slug}`}
      />
      {isMultiFile && resolvedFiles && resolvedFiles.length > 0 && (
        <Installation
          subcategorySlug={slug}
          filePath={`${category.slug}/${subcategory.slug}/${slug}/index.tsx`}
          registry="components"
          itemFiles={resolvedFiles}
        />
      )}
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
  itemFilesMap = {},
  multiFileSlugs = [],
  hasSubcategoryEntryFile = false,
}: Props) {
  const isMulti = subcategory.kind === "multi";
  const primaryItem = subcategory.items[0];
  const multiSet = useMemo(() => new Set(multiFileSlugs), [multiFileSlugs]);
  const hideExamplesHeader = !hasSubcategoryEntryFile;

  const demo = useDemoSource(
    isMulti ? null : category.slug,
    isMulti ? null : subcategory.slug,
    initialDemoCode,
  );

  const primaryItemFiles = useMemo(() => {
    if (!primaryItem) return undefined;
    const files = itemFilesMap[primaryItem.slug];
    if (files && files.length > 0) return files;
    const content = initialSources[primaryItem.slug];
    if (!content) return undefined;
    return [{ path: `${primaryItem.slug}.tsx`, content }];
  }, [primaryItem, itemFilesMap, initialSources]);

  const examples = useMemo(() => subcategory.items, [subcategory.items]);
  const fallbackProps =
    !isMulti && subcategory.props && subcategory.props.length > 0
      ? subcategory.props
      : [];
  const effectiveProps = propsData.length > 0 ? propsData : fallbackProps;
  const moreExamples = subcategory.moreExamples ?? [];

  const pageTitle = mdxMeta?.title || subcategory.name;
  const pageDescription = mdxMeta?.description || subcategory.description;
  const pageTags = mdxMeta?.tags || subcategory.tags || [];

  const segments = useMemo<MdxSegment[]>(() => {
    if (mdxBody && mdxBody.trim().length > 0) {
      return parseMdxSegments(
        mdxBody,
        Boolean(usageCode),
        effectiveProps.length > 0,
      );
    }

    if (isMulti) {
      return [
        { type: "examples" },
        ...(usageCode ? [{ type: "usage" as const }] : []),
        ...(effectiveProps.length > 0 ? [{ type: "props" as const }] : []),
        { type: "more-components" },
      ];
    }

    return [
      { type: "overview" },
      { type: "installations" },
      ...(usageCode ? [{ type: "usage" as const }] : []),
      { type: "examples" },
      ...(effectiveProps.length > 0 ? [{ type: "props" as const }] : []),
      { type: "more-components" },
    ];
  }, [mdxBody, usageCode, effectiveProps.length, isMulti]);

  return (
    <section className="tracking-wide pb-3 sm:pb-5 md:pb-10 w-full">
      <header className="mb-5 md:px-3 w-full">
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight leading-none">
          {pageTitle}
        </h1>

        {pageDescription && (
          <p className="mt-3 max-w-3xl text-sm text-foreground/60 md:text-base">
            {pageDescription}
          </p>
        )}

        {pageTags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {pageTags.map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="h-7! rounded-sm bg-foreground/5 px-3! text-xs font-medium capitalize text-foreground/80"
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

        if (segment.type === "overview" && !isMulti && primaryItem) {
          return (
            <section key={`overview-${index}`} className="mb-5 md:mb-10 w-full">
              <Overview
                code={demo.code}
                source="components"
                cliSlug={primaryItem.slug}
                previewComponentName="demo"
                componentName={category.slug}
                itemName={primaryItem.itemName}
                subcategory={subcategory.slug}
                component={primaryItem.itemName}
                githubUsername={primaryItem.githubUsername}
                slugPath={`${category.slug}/${subcategory.slug}/${primaryItem.slug}`}
              />
            </section>
          );
        }

        if (segment.type === "installations" && !isMulti && primaryItem) {
          return (
            <section key={`install-${index}`} className="mb-5 md:mb-10 w-full">
              <Installation
                subcategorySlug={subcategory.slug}
                filePath={primaryItem.filePath}
                registry="components"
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
              {!hideExamplesHeader && (
                <header className="md:px-3">
                  <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
                    Examples
                  </h2>
                  <p className="mt-1 text-sm text-foreground/50 md:text-base">
                    All variants from this collection.
                  </p>
                </header>
              )}

              <div className="flex w-full flex-col gap-5 md:gap-10">
                {examples.map((example) =>
                  isMulti ? (
                    <MultiItemBlock
                      key={example.slug}
                      item={example}
                      category={category}
                      subcategory={subcategory}
                      initialFiles={itemFilesMap[example.slug]}
                    />
                  ) : (
                    <VariantExampleBlock
                      key={example.slug}
                      item={example}
                      category={category}
                      subcategory={subcategory}
                      initialCode={initialSources[example.slug] || ""}
                      initialFiles={itemFilesMap[example.slug]}
                      isMultiFile={multiSet.has(example.slug)}
                    />
                  ),
                )}
              </div>
            </section>
          );
        }

        if (segment.type === "props" && effectiveProps.length > 0) {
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
              <PropsTable props={effectiveProps} />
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
                <div className="flex w-full flex-col gap-5 md:gap-10">
                  {moreExamples.map((f) => {
                    const slug = toKebabCase(f);
                    return (
                      <MoreExampleBlock
                        key={f}
                        fileName={f}
                        category={category}
                        subcategory={subcategory}
                        initialCode={initialSources[slug] || ""}
                        initialFiles={itemFilesMap[slug]}
                        isMultiFile={multiSet.has(slug)}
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
