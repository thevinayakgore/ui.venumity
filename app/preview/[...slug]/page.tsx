// app/preview/[...slug]/page.tsx
import fs from "fs";
import path from "path";
import { Metadata } from "next";
import PageClient from "./page.client";
import { notFound } from "next/navigation";
import { toKebabCase } from "@/utils/slug-kebab";
import { resolvePreviewBySlug } from "@/registry/registry-utils";
import { brandName, website, handle, username } from "@/lib/brand";

interface PageProps {
  params: Promise<{ slug: string[] }>;
}

const THUMBNAILS_DIR = path.join(process.cwd(), "public", "thumbnails");

function resolvePreviewImage(baseUrl: string, itemSlug: string): string {
  const thumbPath = path.join(THUMBNAILS_DIR, `${itemSlug}.webp`);
  if (fs.existsSync(thumbPath)) {
    return `${baseUrl}/thumbnails/${itemSlug}.webp`;
  }
  return `${baseUrl}/bg.webp`;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const slugPath = slug.join("/");
  const lastSegment = toKebabCase(slug[slug.length - 1] ?? "");

  const resolved = resolvePreviewBySlug(slugPath);

  if (!resolved) {
    return {
      title: `Preview Not Found - ${brandName}`,
      description: "The requested preview could not be found.",
      robots: { index: false, follow: false },
    };
  }

  const {
    itemName,
    description,
    categoryName,
    subcategoryName,
    slugPath: canonicalPath,
  } = resolved;

  const isDemoPreview = lastSegment === "demo";
  const baseUrl = (website || "https://ui.venumity.com").replace(/\/+$/, "");

  const pageUrl = `${baseUrl}/preview/${canonicalPath}`;
  const ogImage = resolvePreviewImage(baseUrl, toKebabCase(itemName));

  const title = isDemoPreview
    ? `${subcategoryName} : Preview`
    : `${itemName} : Preview`;

  const finalDescription = isDemoPreview
    ? `Live preview of the ${subcategoryName} demo from the ${categoryName} collection. ${description}`
    : description ||
      `Live preview of ${itemName} from the ${subcategoryName} collection in ${categoryName}.`;

  const keywords = isDemoPreview
    ? [
        `${subcategoryName} demo`,
        `${subcategoryName} preview`,
        categoryName,
        subcategoryName,
        "react component demo",
        "nextjs live preview",
        "tailwind css",
        "shadcn ui",
        "framer motion",
      ]
    : [
        itemName,
        categoryName,
        subcategoryName,
        "react component",
        "nextjs component",
        "tailwind css",
        "shadcn ui",
        "live preview",
        "interactive demo",
      ];

  return {
    title: {
      absolute: title,
    },
    description: finalDescription,
    keywords,
    metadataBase: new URL(baseUrl),
    alternates: { canonical: pageUrl },
    authors: [{ name: "Vinayak Gore", url: handle }],
    creator: `@${username}`,
    openGraph: {
      title,
      description: finalDescription,
      url: pageUrl,
      siteName: brandName,
      type: "website",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: isDemoPreview
            ? `${subcategoryName} demo preview`
            : `${itemName} preview`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: finalDescription,
      images: [ogImage],
      creator: `@${username}`,
      site: "@venumityui",
    },
    robots: {
      index: false,
      follow: true,
    },
    category: categoryName,
  };
}

export default async function PreviewPage({ params }: PageProps) {
  const { slug } = await params;

  if (!slug || slug.length === 0) {
    notFound();
  }

  return <PageClient slugPath={slug.join("/")} />;
}
