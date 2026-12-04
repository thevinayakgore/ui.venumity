// app/api/registry/components/route.ts
import { NextResponse } from "next/server";
import { COMPONENTS } from "@/registry/components";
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

    const components = COMPONENTS.flatMap((cat) =>
      cat.subcategories.flatMap((sub) => {
        const override = componentMdx[`${cat.slug}/${sub.slug}`];
        const subTitle = override?.title?.trim() || sub.name || "";
        const subDescription =
          override?.description?.trim() ||
          sub.description?.trim() ||
          `${sub.items.length} component${sub.items.length !== 1 ? "s" : ""} for ${subTitle.toLowerCase()}`;
        const subTags =
          override?.tags && override.tags.length > 0
            ? override.tags
            : sub.tags || [];

        const thumbCandidates = [
          sub.thumbnail,
          sub.items[0]?.slug || null,
          sub.slug,
        ].filter(Boolean) as string[];

        const thumbnailName = thumbCandidates[0] || null;

        return sub.items.map((item) => ({
          $schema: "https://ui.shadcn.com/schema/registry-item.json",
          name: item.slug,
          displayName: item.itemName || "",
          slug: item.slug,
          category: cat.name || "",
          categorySlug: cat.slug || "",
          categoryIcon: cat.icon || "",
          categoryTags: cat.tags || [],
          subcategory: subTitle,
          subcategorySlug: sub.slug || "",
          subcategoryDescription: subDescription,
          subcategoryTags: subTags,
          subcategoryKind: sub.kind || "variant",
          thumbnail: thumbnailName
            ? `/api/thumbnails?name=${thumbnailName}`
            : null,
          thumbnailCandidates: thumbCandidates.map(
            (c) => `/api/thumbnails?name=${c}`,
          ),
          path: `${cat.slug}/${sub.slug}/${item.slug}`,
          type: "registry:ui" as const,
          registryKind: "component" as const,
          dependencies: ["lucide-react", "framer-motion"],
          registryDependencies: [],
          files: [
            {
              path: `components/venumity/${cat.slug}/${sub.slug}/${item.slug}.tsx`,
              type: "registry:ui" as const,
              target: `components/ui/${item.slug}.tsx`,
            },
          ],
        }));
      }),
    );

    return NextResponse.json(
      {
        $schema: "https://ui.shadcn.com/schema/registry.json",
        name: "venumity-ui-components",
        homepage: "https://ui.venumity.com",
        items: components,
        components,
        total: components.length,
      },
      {
        headers: {
          ...CORS_HEADERS,
          "Cache-Control": "public, max-age=60, s-maxage=60, must-revalidate",
        },
      },
    );
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `Failed to fetch components: ${errorMessage}` },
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