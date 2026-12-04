// app/api/components/route.ts
import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { toKebabCase } from "@/utils/slug-kebab";
import { COMPONENTS } from "@/registry/components";
import { PRIMITIVES } from "@/registry/primitives";

export const revalidate = 60;

const VENUMITY_ROOT = path.resolve(process.cwd(), "components", "venumity");
const SRC_VENUMITY_ROOT = path.resolve(
  process.cwd(),
  "src",
  "components",
  "venumity",
);

function readFileSafe(fullPath: string): string | null {
  try {
    if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
      return fs.readFileSync(fullPath, "utf8");
    }
  } catch {
    return null;
  }
  return null;
}

function resolveComponentSource(
  categorySlug: string,
  subcategorySlug: string,
  itemSlug?: string,
): { path: string; code: string } | null {
  const candidates = [
    ...(itemSlug
      ? [
          `${categorySlug}/${subcategorySlug}/${itemSlug}.tsx`,
          `${categorySlug}/${subcategorySlug}/${itemSlug}/index.tsx`,
        ]
      : []),
    `${categorySlug}/${subcategorySlug}/${subcategorySlug}.tsx`,
    `${categorySlug}/${subcategorySlug}/index.tsx`,
    `${categorySlug}/${subcategorySlug}/main.tsx`,
  ];

  for (const rel of candidates) {
    for (const root of [VENUMITY_ROOT, SRC_VENUMITY_ROOT]) {
      const resolved = path.resolve(
        path.join(/* turbopackIgnore: true */ root, rel),
      );
      if (!resolved.startsWith(root + path.sep)) continue;
      const code = readFileSafe(resolved);
      if (code !== null) {
        return {
          path: `components/venumity/${rel}`,
          code,
        };
      }
    }
  }

  return null;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const action = (searchParams.get("action") || "list").trim();
  const registryType = (searchParams.get("registry") || "components").trim();
  const categoryParam = toKebabCase(searchParams.get("category") || "");
  const subcategoryParam = toKebabCase(searchParams.get("subcategory") || "");
  const itemParam = toKebabCase(searchParams.get("item") || "");
  const slugParam = toKebabCase(searchParams.get("slug") || "");

  const sourcePool = registryType === "primitives" ? PRIMITIVES : COMPONENTS;

  if (action === "cli-source") {
    for (const category of sourcePool) {
      if (categoryParam && toKebabCase(category.slug) !== categoryParam) {
        continue;
      }
      for (const subcategory of category.subcategories) {
        if (
          subcategoryParam &&
          toKebabCase(subcategory.slug) !== subcategoryParam
        ) {
          continue;
        }
        const matchedItem = subcategory.items.find(
          (i) => toKebabCase(i.slug) === itemParam,
        );
        if (matchedItem || !itemParam) {
          const resolved = resolveComponentSource(
            category.slug,
            subcategory.slug,
            matchedItem?.slug,
          );
          if (resolved) {
            return NextResponse.json({
              slug: matchedItem?.slug || subcategory.slug,
              name: matchedItem?.itemName || subcategory.name,
              path: resolved.path,
              code: resolved.code,
              shadcnCommand: `npx shadcn@latest add @venumityui/${matchedItem?.slug || subcategory.slug}`,
            });
          }
        }
      }
    }

    return NextResponse.json(
      { error: "Component source not found" },
      { status: 404 },
    );
  }

  if (action === "shadcn-item" && slugParam) {
    for (const category of [...COMPONENTS, ...PRIMITIVES]) {
      for (const subcategory of category.subcategories) {
        const matchedItem = subcategory.items.find(
          (i) => toKebabCase(i.slug) === slugParam,
        );
        if (matchedItem || toKebabCase(subcategory.slug) === slugParam) {
          const resolved = resolveComponentSource(
            category.slug,
            subcategory.slug,
            matchedItem?.slug,
          );
          if (!resolved) continue;
          const targetSlug = matchedItem?.slug || subcategory.slug;
          return NextResponse.json({
            $schema: "https://ui.shadcn.com/schema/registry-item.json",
            name: targetSlug,
            type: "registry:ui",
            title: matchedItem?.itemName || subcategory.name,
            description:
              subcategory.description?.trim() ||
              `${subcategory.name} from Venumity UI.`,
            files: [
              {
                path: resolved.path,
                type: "registry:ui",
                target: `components/venumity/${targetSlug}.tsx`,
                content: resolved.code,
              },
            ],
          });
        }
      }
    }

    return NextResponse.json({ error: "Item not found" }, { status: 404 });
  }

  const components = sourcePool.flatMap((category) =>
    category.subcategories
      .filter(
        (sub) =>
          (!categoryParam || toKebabCase(category.slug) === categoryParam) &&
          (!subcategoryParam || toKebabCase(sub.slug) === subcategoryParam),
      )
      .flatMap((sub) =>
        sub.items.map((item) => {
          const resolved = resolveComponentSource(
            category.slug,
            sub.slug,
            item.slug,
          );
          return {
            slug: item.slug,
            name: item.itemName,
            category: category.name,
            categorySlug: category.slug,
            subcategory: sub.name,
            subcategorySlug: sub.slug,
            path: resolved?.path || null,
            code: resolved?.code || "",
            shadcnCommand: `npx shadcn@latest add @venumityui/${item.slug}`,
          };
        }),
      ),
  );

  return NextResponse.json({ components });
}
