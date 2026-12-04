// app/sitemap.ts
import fs from "fs";
import path from "path";
import { MetadataRoute } from "next";
import { website } from "@/lib/brand";
import { toKebabCase } from "@/utils/slug-kebab";
import { DOCS_DATA } from "@/registry/site/docs";
import { RESOURCES } from "@/registry/resources";
import { COMPONENTS } from "@/registry/components";
import { PRIMITIVES } from "@/registry/primitives";
import { CHANGELOGS } from "@/registry/site/changelog";

const CONTENT_BASE = path.join(process.cwd(), "content");
const REGISTRY_DOCS_BASE = path.join(process.cwd(), "registry", "docs");
const REGISTRY_RESO_BASE = path.join(process.cwd(), "registry", "reso");
const VENUMITY_BASE = path.join(process.cwd(), "components", "venumity");

function getFileMtime(filePaths: string[], fallback: Date): Date {
  let latest = 0;
  for (const fp of filePaths) {
    try {
      if (fs.existsSync(fp)) {
        const stat = fs.statSync(fp);
        if (stat.mtimeMs > latest) latest = stat.mtimeMs;
      }
    } catch {
      // ignore missing paths
    }
  }
  return latest > 0 ? new Date(latest) : fallback;
}

function getLatestChangelogDate(fallback: Date): Date {
  let latest = 0;
  for (const group of CHANGELOGS) {
    for (const item of group.items) {
      const parsed = new Date(item.date).getTime();
      if (!Number.isNaN(parsed) && parsed > latest) latest = parsed;
    }
  }
  return latest > 0 ? new Date(latest) : fallback;
}

function allItemsHaveSource(
  catSlug: string,
  subSlug: string,
  itemSlugs: string[],
): boolean {
  const dir = path.join(VENUMITY_BASE, catSlug, subSlug);
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return false;
  if (itemSlugs.length === 0) return false;

  for (const itemSlug of itemSlugs) {
    const flat = path.join(dir, `${itemSlug}.tsx`);
    const folderIndex = path.join(dir, itemSlug, "index.tsx");
    if (!fs.existsSync(flat) && !fs.existsSync(folderIndex)) {
      return false;
    }
  }
  return true;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (website || "https://ui.venumity.com").replace(/\/+$/, "");
  const pages: MetadataRoute.Sitemap = [];

  const LAUNCH_DATE = new Date("2025-01-26");
  const LATEST_RELEASE_DATE = getLatestChangelogDate(LAUNCH_DATE);

  const staticPages: Array<{
    path: string;
    priority: number;
    freq: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
    lastModified: Date;
  }> = [
    { path: "", priority: 1.0, freq: "daily", lastModified: LATEST_RELEASE_DATE },
    {
      path: "/components",
      priority: 0.95,
      freq: "daily",
      lastModified: LATEST_RELEASE_DATE,
    },
    {
      path: "/primitives",
      priority: 0.95,
      freq: "daily",
      lastModified: LATEST_RELEASE_DATE,
    },
    {
      path: "/resources",
      priority: 0.9,
      freq: "weekly",
      lastModified: LATEST_RELEASE_DATE,
    },
    {
      path: "/changelog",
      priority: 0.75,
      freq: "weekly",
      lastModified: LATEST_RELEASE_DATE,
    },
    { path: "/faq", priority: 0.7, freq: "monthly", lastModified: LAUNCH_DATE },
    {
      path: "/legal",
      priority: 0.5,
      freq: "yearly",
      lastModified: LAUNCH_DATE,
    },
    {
      path: "/legal/license",
      priority: 0.5,
      freq: "yearly",
      lastModified: LAUNCH_DATE,
    },
    {
      path: "/legal/privacy",
      priority: 0.5,
      freq: "yearly",
      lastModified: LAUNCH_DATE,
    },
    {
      path: "/legal/terms",
      priority: 0.5,
      freq: "yearly",
      lastModified: LAUNCH_DATE,
    },
  ];

  for (const { path: routePath, priority, freq, lastModified } of staticPages) {
    pages.push({
      url: `${baseUrl}${routePath}`,
      lastModified,
      changeFrequency: freq,
      priority,
    });
  }

  for (const category of COMPONENTS) {
    for (const subcategory of category.subcategories) {
      const itemSlugs = subcategory.items.map((i) => i.slug);
      if (!allItemsHaveSource(category.slug, subcategory.slug, itemSlugs)) {
        continue;
      }

      const subDir = path.join(VENUMITY_BASE, category.slug, subcategory.slug);
      const mdxPath = path.join(
        CONTENT_BASE,
        "components",
        category.slug,
        `${subcategory.slug}.mdx`,
      );
      const candidateFiles = [
        mdxPath,
        path.join(subDir, "demo.tsx"),
        ...itemSlugs.flatMap((slug) => [
          path.join(subDir, `${slug}.tsx`),
          path.join(subDir, slug, "index.tsx"),
        ]),
      ];

      pages.push({
        url: `${baseUrl}/components/${category.slug}/${subcategory.slug}`,
        lastModified: getFileMtime(candidateFiles, LATEST_RELEASE_DATE),
        changeFrequency: "weekly",
        priority: 0.85,
      });
    }
  }

  for (const category of PRIMITIVES) {
    for (const subcategory of category.subcategories) {
      const itemSlugs = subcategory.items.map((i) => i.slug);
      if (!allItemsHaveSource(category.slug, subcategory.slug, itemSlugs)) {
        continue;
      }

      const subDir = path.join(VENUMITY_BASE, category.slug, subcategory.slug);
      const mdxPath = path.join(
        CONTENT_BASE,
        "primitives",
        category.slug,
        `${subcategory.slug}.mdx`,
      );
      const candidateFiles = [
        mdxPath,
        path.join(subDir, "demo.tsx"),
        ...itemSlugs.flatMap((slug) => [
          path.join(subDir, `${slug}.tsx`),
          path.join(subDir, slug, "index.tsx"),
        ]),
      ];

      pages.push({
        url: `${baseUrl}/primitives/${category.slug}/${subcategory.slug}`,
        lastModified: getFileMtime(candidateFiles, LATEST_RELEASE_DATE),
        changeFrequency: "weekly",
        priority: 0.85,
      });
    }
  }

  for (const cat of RESOURCES) {
    if (!cat.pages || cat.pages.length === 0) continue;

    for (const page of cat.pages) {
      const pageSlug =
        (page as { slug?: string }).slug || toKebabCase(page.title);
      const mdPath = path.join(
        REGISTRY_RESO_BASE,
        cat.slug.replaceAll("-", ""),
        `${pageSlug.replaceAll("-", "")}.md`,
      );

      pages.push({
        url: `${baseUrl}/resources/${cat.slug}/${pageSlug}`,
        lastModified: getFileMtime([mdPath], LATEST_RELEASE_DATE),
        changeFrequency: "monthly",
        priority: 0.75,
      });
    }
  }

  for (const section of DOCS_DATA) {
    for (const page of section.pages) {
      const docSlug =
        (page as { slug?: string }).slug || toKebabCase(page.page);
      const mdPath = path.join(REGISTRY_DOCS_BASE, `${docSlug}.md`);

      pages.push({
        url: `${baseUrl}/docs/${docSlug}`,
        lastModified: getFileMtime([mdPath], LATEST_RELEASE_DATE),
        changeFrequency: "monthly",
        priority: 0.8,
      });
    }
  }

  return pages;
}