// app/api/registry/route.ts
import { NextResponse } from "next/server";
import { toKebabCase } from "@/utils/slug-kebab";
import { COMPONENTS } from "@/registry/components";
import { PRIMITIVES } from "@/registry/primitives";
import { getMdxDescriptionsMap } from "@/registry/mdx-descriptions.server";

export const revalidate = 60;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

export async function GET() {
  try {
    const componentMdx = getMdxDescriptionsMap("components");
    const primitiveMdx = getMdxDescriptionsMap("primitives");

    const componentData = COMPONENTS.flatMap((category) =>
      category.subcategories.flatMap((subcategory) => {
        const override = componentMdx[`${category.slug}/${subcategory.slug}`];
        const subTitle = override?.title?.trim() || subcategory.name;
        const subDescription =
          override?.description?.trim() ||
          subcategory.description?.trim() ||
          `${subcategory.items.length} component${subcategory.items.length !== 1 ? "s" : ""} for ${subTitle.toLowerCase()}`;
        const subTags =
          override?.tags && override.tags.length > 0
            ? override.tags
            : subcategory.tags || [];

        const thumbCandidates = [
          subcategory.thumbnail,
          subcategory.items[0]?.itemName
            ? toKebabCase(subcategory.items[0].itemName)
            : null,
          toKebabCase(subcategory.name),
        ].filter(Boolean) as string[];

        const thumbnailName = thumbCandidates[0] || null;

        return subcategory.items.map((item) => ({
          name: item.itemName,
          slug: item.slug,
          category: category.name,
          categorySlug: category.slug,
          categoryIcon: category.icon || "",
          categoryTags: category.tags || [],
          subcategory: subTitle,
          subcategorySlug: subcategory.slug,
          subcategoryDescription: subDescription,
          subcategoryTags: subTags,
          subcategoryKind: subcategory.kind || "variant",
          thumbnail: thumbnailName
            ? `/api/thumbnails?name=${thumbnailName}`
            : null,
          thumbnailCandidates: thumbCandidates.map(
            (c) => `/api/thumbnails?name=${c}`,
          ),
          path: `${category.slug}/${subcategory.slug}/${item.slug}`,
          dependencies: [],
          type: "component" as const,
        }));
      }),
    );

    const primitiveData = PRIMITIVES.flatMap((category) =>
      category.subcategories.flatMap((subcategory) => {
        const override = primitiveMdx[`${category.slug}/${subcategory.slug}`];
        const subTitle = override?.title?.trim() || subcategory.name;
        const subDescription =
          override?.description?.trim() ||
          subcategory.description?.trim() ||
          `${subcategory.items.length} primitive${subcategory.items.length !== 1 ? "s" : ""} for ${subTitle.toLowerCase()}`;
        const subTags =
          override?.tags && override.tags.length > 0
            ? override.tags
            : subcategory.tags || [];

        const thumbCandidates = [
          subcategory.thumbnail,
          subcategory.items[0]?.itemName
            ? toKebabCase(subcategory.items[0].itemName)
            : null,
          toKebabCase(subcategory.name),
        ].filter(Boolean) as string[];

        const thumbnailName = thumbCandidates[0] || null;

        return subcategory.items.map((item) => ({
          name: item.itemName,
          slug: item.slug,
          category: category.name,
          categorySlug: category.slug,
          categoryIcon: category.icon || "",
          categoryTags: category.tags || [],
          subcategory: subTitle,
          subcategorySlug: subcategory.slug,
          subcategoryDescription: subDescription,
          subcategoryTags: subTags,
          subcategoryUsage: subcategory.usage || null,
          subcategoryProps: subcategory.props || [],
          subcategoryMoreExamples: subcategory.moreExamples || [],
          thumbnail: thumbnailName
            ? `/api/thumbnails?name=${thumbnailName}`
            : null,
          thumbnailCandidates: thumbCandidates.map(
            (c) => `/api/thumbnails?name=${c}`,
          ),
          path: `${category.slug}/${subcategory.slug}/${item.slug}`,
          dependencies: [],
          type: "primitive" as const,
        }));
      }),
    );

    return NextResponse.json([...componentData, ...primitiveData], {
      headers: {
        ...CORS_HEADERS,
        "Cache-Control": "public, max-age=60, s-maxage=60, must-revalidate",
      },
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `Failed to fetch registry: ${errorMessage}` },
      { status: 500, headers: CORS_HEADERS },
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: CORS_HEADERS,
  });
}