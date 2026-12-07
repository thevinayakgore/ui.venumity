// app/r/[name]/route.ts
import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { toKebabCase } from "@/utils/slug-kebab";
import { COMPONENTS } from "@/registry/components";
import { PRIMITIVES } from "@/registry/primitives";

export const revalidate = 60;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

const VENUMITY_ROOT = path.resolve(
  process.cwd(),
  "components",
  "venumity",
);
const SRC_VENUMITY_ROOT = path.resolve(
  process.cwd(),
  "src",
  "components",
  "venumity",
);

const SHADCN_BASE_MAP: Record<string, string> = {
  "card-content": "card",
  "card-header": "card",
  "card-footer": "card",
  "card-title": "card",
  "card-description": "card",
  "avatar-image": "avatar",
  "avatar-fallback": "avatar",
  "chart-tooltip": "chart",
  "chart-container": "chart",
  "chart-tooltip-content": "chart",
  "chart-tooltip-item": "chart",
  "chart-legend": "chart",
  "chart-grid": "chart",
};

const KNOWN_NPM_PACKAGES: Record<string, string> = {
  recharts: "recharts",
  "date-fns": "date-fns",
  "react-hook-form": "react-hook-form",
  "@hookform/resolvers": "@hookform/resolvers",
  zod: "zod",
  "react-query": "@tanstack/react-query",
  axios: "axios",
  swr: "swr",
  "next-auth": "next-auth",
  bcryptjs: "bcryptjs",
  jsonwebtoken: "jsonwebtoken",
  "react-hot-toast": "react-hot-toast",
  sonner: "sonner",
  "react-toastify": "react-toastify",
  "next-themes": "next-themes",
  "framer-motion": "motion",
  motion: "motion",
};

function detectRegistryDependencies(code: string): string[] {
  const deps: string[] = [];
  const importRegex =
    /import\s+[\s\S]*?\s+from\s+['"]@\/components\/ui\/([^"']+)['"]/g;
  let match: RegExpExecArray | null;
  while ((match = importRegex.exec(code)) !== null) {
    const comp = match[1]
      .replace(/\.tsx?$/, "")
      .replace(/\.jsx?$/, "")
      .replace(/\/index$/, "");
    if (comp) {
      const baseComp = SHADCN_BASE_MAP[comp] || comp;
      if (!deps.includes(baseComp)) {
        deps.push(baseComp);
      }
    }
  }
  return deps;
}

function detectNpmDependencies(
  code: string,
  fallbackDeps: string[] = [],
): string[] {
  const deps = new Set<string>(fallbackDeps);
  const importRegex = /import\s+[\s\S]*?\s+from\s+['"]([^'"]+)['"]/g;
  let match: RegExpExecArray | null;
  while ((match = importRegex.exec(code)) !== null) {
    const importPath = match[1];
    if (
      !importPath.startsWith(".") &&
      !importPath.startsWith("@/") &&
      !importPath.startsWith("/")
    ) {
      let packageName = importPath.split("/")[0];
      if (importPath.startsWith("@") && importPath.includes("/")) {
        const parts = importPath.split("/");
        packageName = `${parts[0]}/${parts[1]}`;
      }
      const skipPackages = [
        "react",
        "react-dom",
        "next",
        "typescript",
        "tailwindcss",
        "postcss",
        "cn",
        "clsx",
        "tailwind-merge",
      ];
      if (
        !skipPackages.includes(packageName) &&
        !skipPackages.includes(packageName.split("/")[0])
      ) {
        const mappedName = KNOWN_NPM_PACKAGES[packageName] || packageName;
        deps.add(mappedName);
      }
    }
  }
  return Array.from(deps);
}

function isFile(filePath: string): boolean {
  try {
    return fs.existsSync(filePath) && fs.statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function isDir(dirPath: string): boolean {
  try {
    return fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory();
  } catch {
    return false;
  }
}

function collectReferencedLocalFiles(
  entryFullPath: string,
  folderRoot: string,
  visited = new Set<string>(),
): Array<{ fullPath: string; relPath: string; content: string }> {
  const resolvedEntry = path.resolve(entryFullPath);
  if (visited.has(resolvedEntry) || !isFile(resolvedEntry)) return [];
  visited.add(resolvedEntry);

  const content = fs.readFileSync(resolvedEntry, "utf8");
  const relPath = path.relative(folderRoot, resolvedEntry).replace(/\\/g, "/");
  const collected = [{ fullPath: resolvedEntry, relPath, content }];

  const relImportRegex = /import\s+[\s\S]*?\s+from\s+['"](\.[^'"]+)['"]/g;
  let match: RegExpExecArray | null;
  while ((match = relImportRegex.exec(content)) !== null) {
    const spec = match[1];
    const baseTarget = path.resolve(path.dirname(resolvedEntry), spec);
    const candidates = [
      baseTarget,
      `${baseTarget}.tsx`,
      `${baseTarget}.ts`,
      `${baseTarget}.css`,
      path.join(baseTarget, "index.tsx"),
      path.join(baseTarget, "index.ts"),
    ];
    for (const cand of candidates) {
      if (cand.startsWith(folderRoot + path.sep) && isFile(cand)) {
        collected.push(
          ...collectReferencedLocalFiles(cand, folderRoot, visited),
        );
        break;
      }
    }
  }

  return collected;
}

type ResolvedFile = {
  path: string;
  type: "registry:ui";
  target: string;
  content: string;
};

function resolveSourceFiles(
  categorySlug: string,
  subcategorySlug: string,
  entrySlug: string,
  itemSlug?: string,
  options: { allowSubcategoryFolderFallback?: boolean } = {},
): ResolvedFile[] | null {
  const targetSlug = itemSlug || entrySlug;

  // 1. Dedicated subfolder for the specific item/entry
  const dedicatedFolders = Array.from(
    new Set(
      [
        itemSlug ? `${categorySlug}/${subcategorySlug}/${itemSlug}` : null,
        `${categorySlug}/${subcategorySlug}/${entrySlug}`,
      ].filter(Boolean) as string[],
    ),
  );

  for (const folderRel of dedicatedFolders) {
    for (const root of [VENUMITY_ROOT, SRC_VENUMITY_ROOT]) {
      const fullFolder = path.resolve(
        path.join(/* turbopackIgnore: true */ root, folderRel),
      );
      if (!fullFolder.startsWith(root + path.sep) || !isDir(fullFolder)) {
        continue;
      }

      const mainEntryCandidates = [
        path.join(fullFolder, "index.tsx"),
        path.join(fullFolder, `${targetSlug}.tsx`),
        path.join(fullFolder, `${entrySlug}.tsx`),
      ].filter(isFile);

      if (mainEntryCandidates.length > 0) {
        const mainFile = mainEntryCandidates[0];
        const depsFiles = collectReferencedLocalFiles(mainFile, fullFolder);
        return depsFiles.map((f) => {
          const isMain = path.resolve(f.fullPath) === path.resolve(mainFile);
          const outName = isMain ? `${entrySlug}.tsx` : f.relPath;
          return {
            path: `components/venumity/${folderRel}/${f.relPath}`,
            type: "registry:ui" as const,
            target: `components/venumity/${outName}`,
            content: f.content,
          };
        });
      }
    }
  }

  // 2. Single file directly under subcategory folder
  const singleCandidates = Array.from(
    new Set(
      [
        itemSlug ? `${categorySlug}/${subcategorySlug}/${itemSlug}.tsx` : null,
        `${categorySlug}/${subcategorySlug}/${entrySlug}.tsx`,
        options.allowSubcategoryFolderFallback
          ? `${categorySlug}/${subcategorySlug}/index.tsx`
          : null,
        options.allowSubcategoryFolderFallback
          ? `${categorySlug}/${subcategorySlug}/main.tsx`
          : null,
      ].filter(Boolean) as string[],
    ),
  );

  for (const rel of singleCandidates) {
    for (const root of [VENUMITY_ROOT, SRC_VENUMITY_ROOT]) {
      const fullPath = path.resolve(
        path.join(/* turbopackIgnore: true */ root, rel),
      );
      if (!fullPath.startsWith(root + path.sep) || !isFile(fullPath)) {
        continue;
      }
      const folderRoot = path.dirname(fullPath);
      const depsFiles = collectReferencedLocalFiles(fullPath, folderRoot);
      return depsFiles.map((f) => {
        const isMain = path.resolve(f.fullPath) === path.resolve(fullPath);
        const outName = isMain ? `${entrySlug}.tsx` : f.relPath;
        return {
          path: `components/venumity/${path.relative(root, f.fullPath).replace(/\\/g, "/")}`,
          type: "registry:ui" as const,
          target: `components/venumity/${outName}`,
          content: f.content,
        };
      });
    }
  }

  return null;
}

function matchesSlug(
  cleanSlug: string,
  ...candidates: Array<string | undefined | null>
): boolean {
  return candidates.some((c) => Boolean(c) && toKebabCase(c!) === cleanSlug);
}

function buildRegistryCatalog() {
  const items: Array<{
    name: string;
    type: "registry:ui";
    title: string;
    description: string;
    dependencies: string[];
    registryDependencies: string[];
    files: Array<{ path: string; type: "registry:ui"; target: string }>;
  }> = [];

  for (const category of COMPONENTS) {
    for (const sub of category.subcategories || []) {
      for (const item of sub.items || []) {
        items.push({
          name: item.slug,
          type: "registry:ui",
          title: item.itemName,
          description:
            sub.description?.trim() ||
            `${item.itemName} component from Venumity UI.`,
          dependencies: ["lucide-react", "motion"],
          registryDependencies: [],
          files: [
            {
              path: `components/venumity/${category.slug}/${sub.slug}/${item.slug}.tsx`,
              type: "registry:ui",
              target: `components/venumity/${item.slug}.tsx`,
            },
          ],
        });
      }
    }
  }

  for (const category of PRIMITIVES) {
    for (const sub of category.subcategories || []) {
      for (const item of sub.items || []) {
        items.push({
          name: item.slug,
          type: "registry:ui",
          title: item.itemName,
          description:
            sub.description?.trim() ||
            `${item.itemName} primitive from Venumity UI.`,
          dependencies: ["lucide-react"],
          registryDependencies: [],
          files: [
            {
              path: `components/venumity/${category.slug}/${sub.slug}/${item.slug}.tsx`,
              type: "registry:ui",
              target: `components/venumity/${item.slug}.tsx`,
            },
          ],
        });
      }
    }
  }

  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "venumity-ui",
    homepage: "https://ui.venumity.com",
    items,
  };
}

function buildRegistryItem(rawName: string) {
  const normalized = toKebabCase(
    String(rawName || "")
      .replace(/\.json$/i, "")
      .trim(),
  );
  if (!normalized) return null;

  const isExplicitPrimitive = normalized.startsWith("primitive-");
  const cleanSlug = isExplicitPrimitive
    ? normalized.replace(/^primitive-/, "")
    : normalized;

  if (!isExplicitPrimitive) {
    for (const category of COMPONENTS) {
      for (const subcategory of category.subcategories || []) {
        if (matchesSlug(cleanSlug, subcategory.slug, subcategory.name)) {
          const files = resolveSourceFiles(
            category.slug,
            subcategory.slug,
            subcategory.slug,
            undefined,
            { allowSubcategoryFolderFallback: true },
          );
          if (files) {
            const combinedCode = files.map((f) => f.content).join("\n");
            return {
              $schema: "https://ui.shadcn.com/schema/registry-item.json",
              name: subcategory.slug,
              type: "registry:ui" as const,
              title: subcategory.name,
              description:
                subcategory.description?.trim() ||
                `${subcategory.name} component from Venumity UI.`,
              dependencies: detectNpmDependencies(combinedCode, [
                "lucide-react",
                "motion",
              ]),
              registryDependencies: detectRegistryDependencies(combinedCode),
              files,
            };
          }
        }

        for (const item of subcategory.items || []) {
          if (matchesSlug(cleanSlug, item.slug, item.itemName)) {
            const files = resolveSourceFiles(
              category.slug,
              subcategory.slug,
              item.slug,
              item.slug,
              { allowSubcategoryFolderFallback: false },
            );
            if (files) {
              const combinedCode = files.map((f) => f.content).join("\n");
              return {
                $schema: "https://ui.shadcn.com/schema/registry-item.json",
                name: item.slug,
                type: "registry:ui" as const,
                title: item.itemName,
                description:
                  subcategory.description?.trim() ||
                  `${item.itemName} — a ${subcategory.name.toLowerCase()} component from Venumity UI.`,
                dependencies: detectNpmDependencies(combinedCode, [
                  "lucide-react",
                  "motion",
                ]),
                registryDependencies: detectRegistryDependencies(combinedCode),
                files,
              };
            }
          }
        }
      }
    }
  }

  for (const category of PRIMITIVES) {
    for (const subcategory of category.subcategories || []) {
      const matchedSub = matchesSlug(
        cleanSlug,
        subcategory.slug,
        subcategory.name,
      );
      const matchedItem = (subcategory.items || []).some((i) =>
        matchesSlug(cleanSlug, i.slug, i.itemName),
      );

      if (matchedSub || matchedItem) {
        const files = resolveSourceFiles(
          category.slug,
          subcategory.slug,
          subcategory.slug,
          undefined,
          { allowSubcategoryFolderFallback: true },
        );
        if (files) {
          const combinedCode = files.map((f) => f.content).join("\n");
          return {
            $schema: "https://ui.shadcn.com/schema/registry-item.json",
            name: isExplicitPrimitive
              ? `primitive-${subcategory.slug}`
              : subcategory.slug,
            type: "registry:ui" as const,
            title: `${subcategory.name} Primitive`,
            description:
              subcategory.description?.trim() ||
              `${subcategory.name} primitive from Venumity UI.`,
            dependencies: detectNpmDependencies(combinedCode, ["lucide-react"]),
            registryDependencies: detectRegistryDependencies(combinedCode),
            files,
          };
        }
      }
    }
  }

  return null;
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ name: string }> },
) {
  const { name } = await context.params;
  const cleanParam = decodeURIComponent(name || "").trim().toLowerCase();

  if (cleanParam === "registry" || cleanParam === "registry.json") {
    return NextResponse.json(buildRegistryCatalog(), {
      headers: {
        ...CORS_HEADERS,
        "Cache-Control": "public, max-age=60, s-maxage=60, must-revalidate",
      },
    });
  }

  const item = buildRegistryItem(name);

  if (!item) {
    return NextResponse.json(
      { error: `Registry item "${name}" not found` },
      { status: 404, headers: CORS_HEADERS },
    );
  }

  return NextResponse.json(item, {
    headers: {
      ...CORS_HEADERS,
      "Cache-Control": "public, max-age=60, s-maxage=60, must-revalidate",
    },
  });
}