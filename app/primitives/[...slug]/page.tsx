// app/primitives/[...slug]/page.tsx
import fs from "fs";
import path from "path";
import { Metadata } from "next";
import { website } from "@/lib/brand";
import PageClient from "./page.client";
import type { PropDefinition } from "@/types";
import { toKebabCase } from "@/utils/slug-kebab";
import type { PrimitiveItem } from "@/types/primitives";
import NoComponent from "@/components/site/content/no-component";
import {
  getPrimitiveCategory,
  getPrimitiveSubcategory,
  getAllPrimitivePathSlugs,
} from "@/registry/registry-utils";

const VENUMITY_BASE = path.join(process.cwd(), "components", "venumity");
const CONTENT_BASE = path.join(process.cwd(), "content", "primitives");
const THUMBNAILS_DIR = path.join(process.cwd(), "public", "thumbnails");

const NON_SOURCE_NAMES = new Set(["demo", "default", "index"]);

export interface PrimitiveMdxMeta {
  title?: string;
  description?: string;
  tags?: string[];
  keywords?: string[];
}

function normalizeSiteUrl(): string {
  return (website || "https://ui.venumity.com").replace(/\/+$/, "");
}

function buildCanonicalPath(baseUrl: string, parts: string[]): string {
  const cleanParts = parts
    .map((p) => p.replace(/^\/+|\/+$/g, ""))
    .filter(Boolean);
  return `${baseUrl}/${cleanParts.join("/")}`;
}

function resolveSocialImageUrl(
  baseUrl: string,
  candidates: Array<string | null | undefined>,
): string {
  const existingNames = fs.existsSync(THUMBNAILS_DIR)
    ? new Set(
        fs
          .readdirSync(THUMBNAILS_DIR)
          .filter((name) => name.endsWith(".webp"))
          .map((name) => name.replace(/\.webp$/, "")),
      )
    : new Set<string>();

  for (const raw of candidates) {
    if (!raw) continue;
    const clean = toKebabCase(raw.replace(/^\/thumbnails\/|\.webp$/g, ""));
    if (existingNames.has(clean)) {
      return `${baseUrl}/thumbnails/${clean}.webp`;
    }
  }

  return `${baseUrl}/bg.webp`;
}

function isRealSourceFile(fileName: string): boolean {
  if (!fileName.endsWith(".tsx")) return false;
  const base = fileName.replace(/\.tsx$/, "").toLowerCase();
  return !NON_SOURCE_NAMES.has(base);
}

function resolveItemSourceFile(
  catSlug: string,
  subSlug: string,
  itemSlug: string,
): string | null {
  const dir = path.join(VENUMITY_BASE, catSlug, subSlug);
  const flat = path.join(dir, `${itemSlug}.tsx`);
  if (fs.existsSync(flat) && isRealSourceFile(`${itemSlug}.tsx`)) {
    return flat;
  }

  const itemDir = path.join(dir, itemSlug);
  const folderIndex = path.join(itemDir, "index.tsx");
  if (
    fs.existsSync(itemDir) &&
    fs.statSync(itemDir).isDirectory() &&
    fs.existsSync(folderIndex)
  ) {
    return folderIndex;
  }

  return null;
}

function allPrimitiveItemsHaveSource(
  catSlug: string,
  subSlug: string,
  itemSlugs: string[],
): boolean {
  const dir = path.join(VENUMITY_BASE, catSlug, subSlug);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return false;
  if (itemSlugs.length === 0) return false;

  for (const itemSlug of itemSlugs) {
    if (!resolveItemSourceFile(catSlug, subSlug, itemSlug)) {
      return false;
    }
  }

  return true;
}

function safeReadFile(filePath: string): string {
  try {
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      return fs.readFileSync(filePath, "utf8");
    }
  } catch {
    // ignore read errors
  }
  return "";
}

function readDemoSource(
  catSlug: string,
  subSlug: string,
  primaryItem?: PrimitiveItem,
): string {
  const demoFile = path.join(VENUMITY_BASE, catSlug, subSlug, "demo.tsx");
  const demoCode = safeReadFile(demoFile);
  if (demoCode) return demoCode;

  if (primaryItem) {
    const primaryFile = resolveItemSourceFile(
      catSlug,
      subSlug,
      primaryItem.slug,
    );
    if (primaryFile) return safeReadFile(primaryFile);
  }

  return "";
}

function readVariantSourcesMap(
  catSlug: string,
  subSlug: string,
  items: PrimitiveItem[],
  moreExamples: string[],
): Record<string, string> {
  const map: Record<string, string> = {};

  for (const item of items) {
    const file = resolveItemSourceFile(catSlug, subSlug, item.slug);
    map[item.slug] = file ? safeReadFile(file) : "";
  }

  for (const fileName of moreExamples) {
    const slug = toKebabCase(fileName);
    const file = resolveItemSourceFile(catSlug, subSlug, slug);
    map[slug] = file ? safeReadFile(file) : "";
  }

  return map;
}

function parseFrontmatterArray(raw: string): string[] {
  const trimmed = raw.trim();
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    return trimmed
      .slice(1, -1)
      .split(",")
      .map((s) => s.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean);
  }
  return trimmed
    .split(",")
    .map((s) => s.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);
}

function stripBackticks(val: string): string {
  const trimmed = val.trim();
  if (!trimmed || trimmed === "—" || trimmed === "-") return "";
  if (trimmed.startsWith("`") && trimmed.endsWith("`") && trimmed.length >= 2) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function splitMarkdownRow(line: string): string[] {
  const inner = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  const cells: string[] = [];
  let current = "";
  let inCode = false;

  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (ch === "`") {
      inCode = !inCode;
      current += ch;
    } else if (ch === "|" && !inCode) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function extractUsageFromBody(body: string): {
  usageCode: string | null;
  cleanedBody: string;
} {
  const usageRegex =
    /(?:^|\r?\n)#\s*Usage\s*\r?\n(?:[\s\S]*?)```(?:tsx|ts|jsx|js)?\r?\n([\s\S]*?)```/i;
  const match = usageRegex.exec(body);

  if (!match) {
    return { usageCode: null, cleanedBody: body };
  }

  const usageCode = match[1].trim();
  const cleanedBody = body
    .replace(usageRegex, "\n#Usage\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return { usageCode, cleanedBody };
}

function extractPropsFromBody(body: string): {
  propsData: PropDefinition[];
  cleanedBody: string;
} {
  const propsHeaderRegex = /(?:^|\r?\n)#\s*Props\s*(?:\r?\n|$)/i;
  const headerMatch = propsHeaderRegex.exec(body);
  if (!headerMatch) {
    return { propsData: [], cleanedBody: body };
  }

  const afterHeaderIndex = headerMatch.index + headerMatch[0].length;
  const rest = body.slice(afterHeaderIndex);
  const nextSectionMatch = /(?:^|\r?\n)#\s*\S+/m.exec(rest);
  const sectionBlock = nextSectionMatch
    ? rest.slice(0, nextSectionMatch.index)
    : rest;

  const lines = sectionBlock.split(/\r?\n/);
  const tableLines: string[] = [];
  let inTable = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      inTable = true;
      tableLines.push(trimmed);
    } else if (inTable && trimmed === "") {
      break;
    } else if (inTable && !trimmed.startsWith("|")) {
      break;
    }
  }

  if (tableLines.length < 3) {
    return { propsData: [], cleanedBody: body };
  }

  const headers = splitMarkdownRow(tableLines[0]).map((h) => h.toLowerCase());
  const dataRows = tableLines.slice(2).map(splitMarkdownRow);

  const propIdx = headers.findIndex((h) => h === "prop" || h === "name");
  const typeIdx = headers.findIndex((h) => h === "type");
  const defaultIdx = headers.findIndex((h) => h === "default");
  const reqIdx = headers.findIndex((h) => h === "required");
  const exIdx = headers.findIndex((h) => h === "example");
  const descIdx = headers.findIndex((h) => h === "description");

  const propsData: PropDefinition[] = dataRows
    .map((cells): PropDefinition | null => {
      const name = stripBackticks(cells[propIdx >= 0 ? propIdx : 0] || "");
      if (!name) return null;

      const type = stripBackticks(cells[typeIdx >= 0 ? typeIdx : 1] || "");
      const defVal =
        defaultIdx >= 0 ? stripBackticks(cells[defaultIdx] || "") : "";
      const reqRaw =
        reqIdx >= 0 ? stripBackticks(cells[reqIdx] || "").toLowerCase() : "";
      const example = exIdx >= 0 ? stripBackticks(cells[exIdx] || "") : "";
      const description =
        descIdx >= 0
          ? cells[descIdx]?.trim() || ""
          : cells[cells.length - 1]?.trim() || "";

      return {
        name,
        type,
        default: defVal || undefined,
        required:
          reqRaw === "true" || reqRaw === "yes"
            ? true
            : reqRaw === "false" || reqRaw === "no"
              ? false
              : undefined,
        example: example || undefined,
        description,
      };
    })
    .filter((item): item is PropDefinition => item !== null);

  const tableBlockRaw = tableLines.join("\n");
  const cleanedBody = body
    .replace(tableBlockRaw, "\n#Props\n")
    .replace(/(?:^|\r?\n)#\s*Props\s*\r?\n\s*\r?\n#Props/i, "\n#Props")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return { propsData, cleanedBody };
}

function readPrimitiveMdx(
  catSlug: string,
  subSlug: string,
): {
  meta: PrimitiveMdxMeta;
  body: string;
  usageCode: string | null;
  propsData: PropDefinition[];
} | null {
  const mdxPath = path.join(CONTENT_BASE, catSlug, `${subSlug}.mdx`);
  if (!fs.existsSync(mdxPath) || !fs.statSync(mdxPath).isFile()) {
    return null;
  }

  try {
    const raw = fs.readFileSync(mdxPath, "utf8");
    const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);

    const meta: PrimitiveMdxMeta = {};
    let rawBody = raw;

    if (fmMatch) {
      const [, frontmatterBlock, body] = fmMatch;
      rawBody = body;

      for (const line of frontmatterBlock.split(/\r?\n/)) {
        const idx = line.indexOf(":");
        if (idx === -1) continue;
        const key = line.slice(0, idx).trim();
        const val = line.slice(idx + 1).trim();

        if (key === "title") meta.title = val.replace(/^["']|["']$/g, "");
        else if (key === "description")
          meta.description = val.replace(/^["']|["']$/g, "");
        else if (key === "tags") meta.tags = parseFrontmatterArray(val);
        else if (key === "keywords") meta.keywords = parseFrontmatterArray(val);
      }
    }

    const { usageCode, cleanedBody: afterUsage } =
      extractUsageFromBody(rawBody);
    const { propsData, cleanedBody: finalBody } =
      extractPropsFromBody(afterUsage);

    return { meta, body: finalBody, usageCode, propsData };
  } catch {
    return null;
  }
}

/* -------------------------------------------------------------------------- */
/*                                Static params                               */
/* -------------------------------------------------------------------------- */

export async function generateStaticParams() {
  return getAllPrimitivePathSlugs()
    .filter((s) => s.length === 2)
    .filter(([catSlug, subSlug]) => {
      const subcategory = getPrimitiveSubcategory(catSlug, subSlug);
      if (!subcategory) return false;
      const itemSlugs = subcategory.items.map((i) => i.slug);
      return allPrimitiveItemsHaveSource(catSlug, subSlug, itemSlugs);
    })
    .map((slug) => ({ slug }));
}

/* -------------------------------------------------------------------------- */
/*                                  Metadata                                  */
/* -------------------------------------------------------------------------- */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [catSlug, subSlug] = slug;
  const category = getPrimitiveCategory(catSlug);
  const subcategory = subSlug
    ? getPrimitiveSubcategory(catSlug, subSlug)
    : null;

  if (!category || !subcategory) return { title: "Not Found | Venumity UI" };

  const mdx = readPrimitiveMdx(category.slug, subcategory.slug);
  const meta = mdx?.meta;

  const baseUrl = normalizeSiteUrl();
  const baseTitle = meta?.title || subcategory.name;
  const title = `${baseTitle} — ${category.name} Primitives | Venumity UI`;
  const canonicalUrl = buildCanonicalPath(baseUrl, [
    "primitives",
    catSlug || "",
    subSlug || "",
  ]);
  const ogImage = resolveSocialImageUrl(baseUrl, [
    subcategory.thumbnail,
    subcategory.slug,
    category.slug,
  ]);

  const exampleList = subcategory.items
    .map((i) => i.itemName)
    .slice(0, 8)
    .join(", ");
  const description =
    meta?.description ||
    subcategory.description ||
    `${subcategory.items.length} ${baseTitle.toLowerCase()} primitives — ${exampleList}. Copy-paste ready for React, Next.js, and Tailwind CSS.`;

  return {
    title,
    description,
    keywords: [
      baseTitle,
      category.name,
      ...(meta?.tags || subcategory.tags || []),
      ...(meta?.keywords || []),
      ...(category.tags || []),
      "ui primitive",
      "react",
      "nextjs",
      "tailwind css",
    ],
    metadataBase: new URL(baseUrl),
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Venumity UI",
      images: [{ url: ogImage, alt: title }],
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
      creator: "@thevinayakgore",
    },
    robots: { index: true, follow: true },
  };
}

/* -------------------------------------------------------------------------- */
/*                                   Page                                     */
/* -------------------------------------------------------------------------- */

export default async function PrimitiveSubcategoryPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const [catSlug, subSlug] = slug;

  const category = getPrimitiveCategory(catSlug);
  const subcategory = subSlug
    ? getPrimitiveSubcategory(catSlug, subSlug)
    : null;

  if (!category || !subcategory) {
    return <NoComponent />;
  }

  const itemSlugs = subcategory.items.map((item) => item.slug);
  const available = allPrimitiveItemsHaveSource(
    category.slug,
    subcategory.slug,
    itemSlugs,
  );

  if (!available) {
    return <NoComponent />;
  }

  const mdx = readPrimitiveMdx(category.slug, subcategory.slug);
  const moreExamples = subcategory.moreExamples ?? [];
  const initialDemoCode = readDemoSource(
    category.slug,
    subcategory.slug,
    subcategory.items[0],
  );
  const initialSources = readVariantSourcesMap(
    category.slug,
    subcategory.slug,
    subcategory.items,
    moreExamples,
  );

  return (
    <PageClient
      category={category}
      subcategory={subcategory}
      mdxBody={mdx?.body ?? null}
      mdxMeta={mdx?.meta}
      usageCode={mdx?.usageCode ?? null}
      propsData={mdx?.propsData ?? []}
      initialDemoCode={initialDemoCode}
      initialSources={initialSources}
    />
  );
}
