// app/resources/[...slug]/page.tsx
import fs from "fs";
import path from "path";
import { Metadata } from "next";
import { website } from "@/lib/brand";
import PageClient from "./page.client";
import NoComponent from "@/app/not-found";
import { toKebabCase } from "@/utils/slug-kebab";
import { getCategoryBySlug, getAllResources } from "@/registry/resources";

const RESOURCES_BASE = path.join(process.cwd(), "registry", "reso");
const PUBLIC_DIR = path.join(process.cwd(), "public");

function resourceHasSource(catSlug: string, pageSlug: string): boolean {
  const filePath = path.join(RESOURCES_BASE, catSlug, `${pageSlug}.md`);
  return fs.existsSync(filePath) && fs.statSync(filePath).isFile();
}

function resolveResourceOgImage(
  baseUrl: string,
  pageSlug: string,
  coverImage?: string,
): string {
  if (coverImage) {
    if (/^https?:\/\//i.test(coverImage)) return coverImage;
    const cleanCover = coverImage.replace(/^\/+/, "");
    if (fs.existsSync(path.join(PUBLIC_DIR, cleanCover))) {
      return `${baseUrl}/${cleanCover}`;
    }
  }

  const webpCover = path.join(PUBLIC_DIR, "covers", `${pageSlug}.webp`);
  if (fs.existsSync(webpCover)) {
    return `${baseUrl}/covers/${pageSlug}.webp`;
  }

  return `${baseUrl}/bg.webp`;
}

export async function generateStaticParams() {
  const categories = getAllResources();
  const params: { slug: string[] }[] = [];

  categories.forEach((category) => {
    category.pages.forEach((page) => {
      const pageSlug = toKebabCase(page.title);
      if (resourceHasSource(category.slug, pageSlug)) {
        params.push({ slug: [category.slug, pageSlug] });
      }
    });
  });

  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [catSlug, pageSlug] = slug;

  const category = getCategoryBySlug(catSlug);
  const page = category?.pages.find((p) => toKebabCase(p.title) === pageSlug);

  if (!category || !page) return { title: "Not Found | Venumity UI" };

  const baseUrl = (website || "https://ui.venumity.com").replace(/\/+$/, "");
  const title = `${page.title} – ${category.name} | Venumity UI`;
  const description = page.description || `Learn more about ${page.title}`;
  const canonicalUrl = `${baseUrl}/resources/${catSlug}/${pageSlug}`;
  const ogImage = resolveResourceOgImage(baseUrl, pageSlug, page.coverImage);

  return {
    title,
    description,
    keywords: [page.title, category.name, ...(page.tags || [])],
    metadataBase: new URL(baseUrl),
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: "Venumity UI",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      locale: "en_US",
      type: "article",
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

export default async function ResourcePage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;

  if (slug.length !== 2) return <NoComponent />;

  const [catSlug, pageSlug] = slug;

  const category = getCategoryBySlug(catSlug);
  const page = category?.pages.find((p) => toKebabCase(p.title) === pageSlug);

  if (!category || !page) return <NoComponent />;

  const available = resourceHasSource(catSlug, pageSlug);
  if (!available) return <NoComponent />;

  const pages = category.pages;
  const currentIndex = pages.findIndex(
    (p) => toKebabCase(p.title) === pageSlug,
  );

  const prevPage = currentIndex > 0 ? pages[currentIndex - 1] : null;

  let nextPage = null;
  let nextCategorySlug = catSlug;
  let nextPageSlug = null;

  if (currentIndex < pages.length - 1) {
    nextPage = pages[currentIndex + 1];
    nextPageSlug = toKebabCase(nextPage.title);
  } else {
    const allCategories = getAllResources();
    const currentCatIndex = allCategories.findIndex(
      (cat) => cat.slug === catSlug,
    );
    if (currentCatIndex !== -1 && currentCatIndex < allCategories.length - 1) {
      const nextCat = allCategories[currentCatIndex + 1];
      const nextCatPages = nextCat.pages || [];
      if (nextCatPages.length > 0) {
        nextPage = nextCatPages[0];
        nextCategorySlug = nextCat.slug;
        nextPageSlug = toKebabCase(nextPage.title);
      }
    }
  }

  let markdownContent = null;

  try {
    const fullPath = path.join(RESOURCES_BASE, catSlug, `${pageSlug}.md`);
    markdownContent = fs.readFileSync(fullPath, "utf-8");
  } catch (err) {
    console.error("Failed to read markdown", err);
  }

  return (
    <PageClient
      page={page}
      prevPage={prevPage}
      nextPage={nextPage}
      category={category.slug}
      nextPageSlug={nextPageSlug}
      markdownContent={markdownContent}
      nextCategorySlug={nextCategorySlug}
    />
  );
}