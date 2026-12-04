// app/api/components/route.ts
export const dynamic = "force-dynamic";
import fs from "fs";
import path from "path";
import { toKebabCase } from "@/utils/slug-kebab";
import { COMPONENTS } from "@/registry/components";
import { PRIMITIVES } from "@/registry/primitives";
import { NextRequest, NextResponse } from "next/server";

const VENUMITY_BASE = path.join(process.cwd(), "components", "venumity");
const SOURCE_BASE = path.join(process.cwd(), "components", "ui");

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, If-None-Match",
};

function resolveInside(baseDir: string, relativePath: string): string | null {
  try {
    const cleaned = decodeURIComponent(relativePath).replace(/^\/+/, "");
    const resolvedBase = path.resolve(baseDir);
    const resolvedTarget = path.resolve(resolvedBase, cleaned);
    if (
      resolvedTarget !== resolvedBase &&
      !resolvedTarget.startsWith(`${resolvedBase}${path.sep}`)
    ) {
      return null;
    }
    return resolvedTarget;
  } catch {
    return null;
  }
}

function mtimeOf(fileOrFolder: string): string {
  try {
    const stat = fs.statSync(/*turbopackIgnore: true*/ fileOrFolder);
    return `${stat.mtimeMs}`;
  } catch {
    return "0";
  }
}

function jsonWithETag(
  request: NextRequest,
  data: unknown,
  etag: string,
  status = 200,
) {
  const incoming = request.headers.get("if-none-match");
  if (incoming && incoming === etag) {
    return new NextResponse(null, {
      status: 304,
      headers: {
        ...CORS_HEADERS,
        ETag: etag,
        "Cache-Control": "private, no-cache, must-revalidate",
      },
    });
  }
  return NextResponse.json(data, {
    status,
    headers: {
      ...CORS_HEADERS,
      ETag: etag,
      "Cache-Control": "private, no-cache, must-revalidate",
    },
  });
}

function jsonError(message: string, status = 400) {
  return NextResponse.json(
    { error: message },
    {
      status,
      headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
    },
  );
}

function readAllFiles(
  folderPath: string,
  basePath: string,
): Array<{ path: string; content: string }> {
  const files: Array<{ path: string; content: string }> = [];
  if (!fs.existsSync(/*turbopackIgnore: true*/ folderPath)) return files;

  for (const item of fs.readdirSync(/*turbopackIgnore: true*/ folderPath, {
    withFileTypes: true,
  })) {
    const fullPath = path.join(/*turbopackIgnore: true*/ folderPath, item.name);
    if (item.isDirectory()) {
      files.push(...readAllFiles(fullPath, basePath));
    } else if (
      item.isFile() &&
      (item.name.endsWith(".tsx") ||
        item.name.endsWith(".ts") ||
        item.name.endsWith(".css"))
    ) {
      files.push({
        path: path.relative(basePath, fullPath).replace(/\\/g, "/"),
        content: fs.readFileSync(/*turbopackIgnore: true*/ fullPath, "utf-8"),
      });
    }
  }
  return files;
}

function findSubcategoryDir(
  category: string,
  subcategory: string,
): string | null {
  const candidatePath = path.join(
    VENUMITY_BASE,
    toKebabCase(category),
    toKebabCase(subcategory),
  );

  if (
    fs.existsSync(/*turbopackIgnore: true*/ candidatePath) &&
    fs.statSync(/*turbopackIgnore: true*/ candidatePath).isDirectory()
  ) {
    return candidatePath;
  }
  return null;
}

function findComponent(
  base: string,
  categoryOrItem: string,
  parts: string[],
): {
  code: string;
  isFolder: boolean;
  files: Array<{ path: string; content: string }>;
} | null {
  const baseDirEntries = fs.existsSync(/*turbopackIgnore: true*/ base)
    ? fs.readdirSync(/*turbopackIgnore: true*/ base, { withFileTypes: true })
    : [];
  const categoryDir = baseDirEntries.find(
    (e) =>
      e.isDirectory() && toKebabCase(e.name) === toKebabCase(categoryOrItem),
  );
  if (!categoryDir) return null;

  const baseDir = path.join(/*turbopackIgnore: true*/ base, categoryDir.name);
  const partsKebab = parts.map(toKebabCase);
  const singleFile =
    path.join(/*turbopackIgnore: true*/ baseDir, ...partsKebab) + ".tsx";
  if (
    fs.existsSync(/*turbopackIgnore: true*/ singleFile) &&
    fs.statSync(/*turbopackIgnore: true*/ singleFile).isFile()
  ) {
    return {
      code: fs.readFileSync(/*turbopackIgnore: true*/ singleFile, "utf-8"),
      isFolder: false,
      files: [],
    };
  }

  const folderPath = path.join(
    /*turbopackIgnore: true*/ baseDir,
    ...partsKebab,
  );
  const indexPath = path.join(
    /*turbopackIgnore: true*/ folderPath,
    "index.tsx",
  );
  if (
    fs.existsSync(/*turbopackIgnore: true*/ indexPath) &&
    fs.statSync(/*turbopackIgnore: true*/ indexPath).isFile()
  ) {
    return {
      code: fs.readFileSync(/*turbopackIgnore: true*/ indexPath, "utf-8"),
      isFolder: true,
      files: readAllFiles(folderPath, folderPath),
    };
  }

  const searchKebab = (dir: string, remaining: string[]): string | null => {
    if (remaining.length === 0) return null;
    const [head, ...rest] = remaining;
    const entries = fs.readdirSync(/*turbopackIgnore: true*/ dir, {
      withFileTypes: true,
    });

    for (const e of entries) {
      const eKebab = toKebabCase(e.name.replace(/\.tsx$/, ""));
      if (eKebab !== head) continue;

      if (e.isFile() && e.name.endsWith(".tsx")) {
        if (rest.length === 0)
          return path.join(/*turbopackIgnore: true*/ dir, e.name);
      } else if (e.isDirectory()) {
        if (rest.length === 0) {
          const idx = path.join(
            /*turbopackIgnore: true*/ dir,
            e.name,
            "index.tsx",
          );
          if (fs.existsSync(/*turbopackIgnore: true*/ idx)) return idx;
        } else {
          const found = searchKebab(
            path.join(/*turbopackIgnore: true*/ dir, e.name),
            rest,
          );
          if (found) return found;
        }
      }
    }
    return null;
  };

  const found = searchKebab(baseDir, partsKebab);
  if (found) {
    const isIdx = found.endsWith("index.tsx");
    const folderPath2 = path.dirname(/*turbopackIgnore: true*/ found);
    return {
      code: fs.readFileSync(/*turbopackIgnore: true*/ found, "utf-8"),
      isFolder: isIdx,
      files: isIdx
        ? readAllFiles(
            /*turbopackIgnore: true*/ folderPath2,
            /*turbopackIgnore: true*/ folderPath2,
          )
        : [],
    };
  }

  return null;
}

function findSourceWithFallback(
  item: string,
  category?: string,
  subcategory?: string,
): {
  code: string;
  isFolder: boolean;
  files: Array<{ path: string; content: string }>;
  sourceType: "ui" | "demo";
} | null {
  const itemKebab = toKebabCase(item);

  if (fs.existsSync(/*turbopackIgnore: true*/ SOURCE_BASE)) {
    const entries = fs.readdirSync(/*turbopackIgnore: true*/ SOURCE_BASE, {
      withFileTypes: true,
    });

    const flatFile = entries.find(
      (e) =>
        e.isFile() &&
        e.name.endsWith(".tsx") &&
        toKebabCase(e.name.replace(/\.tsx$/, "")) === itemKebab,
    );
    if (flatFile) {
      const filePath = path.join(
        /*turbopackIgnore: true*/ SOURCE_BASE,
        flatFile.name,
      );
      return {
        code: fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf-8"),
        isFolder: false,
        files: [],
        sourceType: "ui",
      };
    }

    const folder = entries.find(
      (e) => e.isDirectory() && toKebabCase(e.name) === itemKebab,
    );
    if (folder) {
      const folderPath = path.join(
        /*turbopackIgnore: true*/ SOURCE_BASE,
        folder.name,
      );
      const indexPath = path.join(
        /*turbopackIgnore: true*/ folderPath,
        "index.tsx",
      );
      if (fs.existsSync(/*turbopackIgnore: true*/ indexPath)) {
        return {
          code: fs.readFileSync(/*turbopackIgnore: true*/ indexPath, "utf-8"),
          isFolder: true,
          files: readAllFiles(folderPath, folderPath),
          sourceType: "ui",
        };
      }
    }
  }

  if (category && subcategory) {
    const demoParts = [toKebabCase(subcategory), toKebabCase(item)];
    const demo = findComponent(VENUMITY_BASE, category, demoParts);
    if (demo) {
      return { ...demo, sourceType: "demo" };
    }
  }

  return null;
}

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const action: string = sp.get("action") || "";

    if (!action) {
      return NextResponse.json(
        {
          name: "Venumity Components API",
          message: "Provide an action query parameter.",
          actions: [
            "cli-list",
            "cli-source",
            "source",
            "primitive-source",
            "primitive-demo",
            "list",
            "file",
            "structure",
            "component-folder",
            "item-files",
            "check",
            "registry-summary",
            "shadcn-item",
          ],
        },
        { headers: CORS_HEADERS },
      );
    }

    if (action === "registry-summary") {
      const componentsList = COMPONENTS.flatMap((cat) =>
        cat.subcategories.flatMap((sub) =>
          sub.items.map((item) => ({
            name: toKebabCase(item.itemName || ""),
            displayName: item.itemName || "",
            slug: item.slug,
            category: cat.name || "",
            categorySlug: cat.slug || "",
            subcategory: sub.name || "",
            subcategorySlug: sub.slug || "",
            subcategoryDescription: sub.description || "",
            subcategoryTags: sub.tags || [],
            subcategoryKind: sub.kind || "variant",
            path: `${cat.slug}/${sub.slug}/${item.slug}`,
            type: "component" as const,
          })),
        ),
      );

      const primitivesList = PRIMITIVES.flatMap((cat) =>
        cat.subcategories.flatMap((sub) =>
          sub.items.map((item) => ({
            name: item.itemName,
            slug: item.slug,
            category: cat.name || "",
            categorySlug: cat.slug || "",
            subcategory: sub.name || "",
            subcategorySlug: sub.slug || "",
            subcategoryDescription: sub.description || "",
            subcategoryTags: sub.tags || [],
            path: `${cat.slug}/${sub.slug}/${item.slug}`,
            type: "primitive" as const,
          })),
        ),
      );

      return NextResponse.json(
        {
          counts: {
            components: componentsList.length,
            primitives: primitivesList.length,
            total: componentsList.length + primitivesList.length,
          },
          components: componentsList,
          primitives: primitivesList,
        },
        { headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } },
      );
    }

    if (action === "shadcn-item") {
      const slug = toKebabCase(sp.get("slug") || "");
      if (!slug) return jsonError("slug required", 400);

      for (const cat of COMPONENTS) {
        for (const sub of cat.subcategories) {
          const found = sub.items.find((i) => i.slug === slug);
          if (found) {
            const subPath = findSubcategoryDir(cat.slug, sub.slug);
            if (!subPath) {
              return jsonError("Subcategory directory not found", 404);
            }
            const flat = path.join(
              /*turbopackIgnore: true*/ subPath,
              `${slug}.tsx`,
            );
            const folder = path.join(/*turbopackIgnore: true*/ subPath, slug);

            const files =
              fs.existsSync(/*turbopackIgnore: true*/ folder) &&
              fs.statSync(/*turbopackIgnore: true*/ folder).isDirectory()
                ? readAllFiles(folder, folder).map((f) => ({
                    path: `components/venumity/${cat.slug}/${sub.slug}/${slug}/${f.path}`,
                    type: "registry:ui",
                    target: `components/ui/${slug}/${f.path}`,
                    content: f.content,
                  }))
                : fs.existsSync(/*turbopackIgnore: true*/ flat)
                  ? [
                      {
                        path: `components/venumity/${cat.slug}/${sub.slug}/${slug}.tsx`,
                        type: "registry:ui",
                        target: `components/ui/${slug}.tsx`,
                        content: fs.readFileSync(
                          /*turbopackIgnore: true*/ flat,
                          "utf-8",
                        ),
                      },
                    ]
                  : [];

            return NextResponse.json(
              {
                $schema: "https://ui.shadcn.com/schema/registry-item.json",
                name: found.slug,
                type: "registry:ui",
                title: found.itemName,
                description: sub.description || `${found.itemName} component`,
                dependencies: ["lucide-react", "framer-motion"],
                registryDependencies: [],
                files,
              },
              { headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } },
            );
          }
        }
      }

      for (const cat of PRIMITIVES) {
        for (const sub of cat.subcategories) {
          const found = sub.items.find((i) => i.slug === slug);
          if (found) {
            const subPath = findSubcategoryDir(cat.slug, sub.slug);
            if (!subPath) {
              return jsonError("Subcategory directory not found", 404);
            }
            const flat = path.join(
              /*turbopackIgnore: true*/ subPath,
              `${slug}.tsx`,
            );
            const files = fs.existsSync(/*turbopackIgnore: true*/ flat)
              ? [
                  {
                    path: `components/venumity/${cat.slug}/${sub.slug}/${slug}.tsx`,
                    type: "registry:ui",
                    target: `components/ui/${slug}.tsx`,
                    content: fs.readFileSync(
                      /*turbopackIgnore: true*/ flat,
                      "utf-8",
                    ),
                  },
                ]
              : [];

            return NextResponse.json(
              {
                $schema: "https://ui.shadcn.com/schema/registry-item.json",
                name: found.slug,
                type: "registry:ui",
                title: found.itemName,
                description: sub.description || `${found.itemName} primitive`,
                dependencies: ["lucide-react"],
                registryDependencies: [],
                files,
              },
              { headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } },
            );
          }
        }
      }

      return jsonError(`Item "${slug}" not found`, 404);
    }

    if (action === "cli-list") {
      const category = sp.get("category") || "";
      const subcategory = sp.get("subcategory") || "";

      if (!category || !subcategory)
        return jsonError("category and subcategory required", 400);

      const subPath = findSubcategoryDir(category, subcategory);
      if (!subPath) return jsonError("Subcategory not found", 404);

      const out: Array<{
        name: string;
        code: string;
        isFolder: boolean;
        files?: Array<{ path: string; content: string }>;
      }> = [];

      for (const item of fs.readdirSync(/*turbopackIgnore: true*/ subPath, {
        withFileTypes: true,
      })) {
        if (item.isFile() && item.name.endsWith(".tsx")) {
          const flatFile = path.join(
            /*turbopackIgnore: true*/ subPath,
            item.name,
          );
          out.push({
            name: item.name.replace(/\.tsx$/, ""),
            code: fs.readFileSync(/*turbopackIgnore: true*/ flatFile, "utf-8"),
            isFolder: false,
          });
        } else if (item.isDirectory()) {
          const itemFolder = path.join(
            /*turbopackIgnore: true*/ subPath,
            item.name,
          );
          const indexPath = path.join(
            /*turbopackIgnore: true*/ itemFolder,
            "index.tsx",
          );
          if (fs.existsSync(/*turbopackIgnore: true*/ indexPath)) {
            out.push({
              name: item.name,
              code: fs.readFileSync(
                /*turbopackIgnore: true*/ indexPath,
                "utf-8",
              ),
              isFolder: true,
              files: readAllFiles(itemFolder, itemFolder),
            });
          } else {
            const tsxFiles = fs
              .readdirSync(/*turbopackIgnore: true*/ itemFolder, {
                withFileTypes: true,
              })
              .filter((f) => f.isFile() && f.name.endsWith(".tsx"));
            for (const tsxFile of tsxFiles) {
              const nestedFile = path.join(
                /*turbopackIgnore: true*/ itemFolder,
                tsxFile.name,
              );
              out.push({
                name: tsxFile.name.replace(/\.tsx$/, ""),
                code: fs.readFileSync(
                  /*turbopackIgnore: true*/ nestedFile,
                  "utf-8",
                ),
                isFolder: false,
              });
            }
          }
        }
      }

      return NextResponse.json(
        { components: out },
        { headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } },
      );
    }

    if (action === "cli-source") {
      const category = sp.get("category") || "";
      const subcategory = sp.get("subcategory") || "";
      const item = sp.get("item") || "";

      if (!category || !subcategory || !item)
        return jsonError("category, subcategory, item required", 400);

      const subPath = findSubcategoryDir(category, subcategory);
      if (!subPath) return jsonError("Subcategory not found", 404);

      const itemKebab = toKebabCase(item);
      const flat = path.join(
        /*turbopackIgnore: true*/ subPath,
        `${itemKebab}.tsx`,
      );
      const folder = path.join(/*turbopackIgnore: true*/ subPath, itemKebab);

      if (
        fs.existsSync(/*turbopackIgnore: true*/ flat) &&
        fs.statSync(/*turbopackIgnore: true*/ flat).isFile()
      ) {
        return NextResponse.json(
          {
            kind: "single",
            entry: `${itemKebab}.tsx`,
            code: fs.readFileSync(/*turbopackIgnore: true*/ flat, "utf-8"),
            files: [],
          },
          { headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } },
        );
      }

      if (
        fs.existsSync(/*turbopackIgnore: true*/ folder) &&
        fs.statSync(/*turbopackIgnore: true*/ folder).isDirectory()
      ) {
        const files = readAllFiles(folder, folder);
        const entry = files.find(
          (f) => f.path === "index.tsx" || f.path.endsWith("/index.tsx"),
        );
        return NextResponse.json(
          {
            kind: "multi",
            entry: entry?.path || files[0]?.path || "index.tsx",
            code: entry?.content || files[0]?.content || "",
            files,
          },
          { headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } },
        );
      }

      return jsonError("Item not found", 404);
    }

    if (action === "demo") {
      const category = sp.get("category") || "";
      const subcategory = sp.get("subcategory") || "";
      const item = sp.get("item") || "";
      if (!category || !item)
        return jsonError("category and item required", 400);

      const parts = [subcategory, item].filter(Boolean);
      const demo = findComponent(VENUMITY_BASE, category, parts);
      if (!demo) return jsonError("Demo not found", 404);
      return jsonError("Use action=item-files instead", 400);
    }

    if (action === "source") {
      const item = sp.get("item") || "";
      const category = sp.get("category") || "";
      const subcategory = sp.get("subcategory") || "";
      if (!item) return jsonError("item required", 400);

      const source = findSourceWithFallback(item, category, subcategory);
      if (!source) return jsonError("Source not found", 404);
      return NextResponse.json(source, {
        headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
      });
    }

    if (action === "primitive-source") {
      const filePath = sp.get("filePath") || "";
      if (!filePath) return jsonError("filePath required", 400);

      const full = resolveInside(VENUMITY_BASE, filePath);
      if (!full) return jsonError("Invalid filePath", 400);

      let resolved: string | null = null;

      if (
        fs.existsSync(/*turbopackIgnore: true*/ full) &&
        fs.statSync(/*turbopackIgnore: true*/ full).isFile()
      ) {
        resolved = full;
      } else {
        const dir = path.dirname(/*turbopackIgnore: true*/ full);
        const idx = path.join(/*turbopackIgnore: true*/ dir, "index.tsx");
        if (fs.existsSync(/*turbopackIgnore: true*/ idx)) {
          resolved = idx;
        } else if (
          fs.existsSync(/*turbopackIgnore: true*/ dir) &&
          fs.statSync(/*turbopackIgnore: true*/ dir).isDirectory()
        ) {
          const files = fs.readdirSync(/*turbopackIgnore: true*/ dir, {
            withFileTypes: true,
          });
          const firstTsx = files.find(
            (f) => f.isFile() && f.name.endsWith(".tsx"),
          );
          if (firstTsx) {
            resolved = path.join(/*turbopackIgnore: true*/ dir, firstTsx.name);
          }
        }
      }

      if (!resolved) return jsonError("File not found", 404);

      const rawCode = fs.readFileSync(
        /*turbopackIgnore: true*/ resolved,
        "utf-8",
      );
      const etag = `"${mtimeOf(resolved)}-${path.basename(resolved)}-raw"`;

      return jsonWithETag(
        request,
        { code: rawCode, name: path.basename(resolved), path: filePath },
        etag,
      );
    }

    if (action === "primitive-demo") {
      const category = sp.get("category") || "";
      const subcategory = sp.get("subcategory") || "";
      const demoName = sp.get("demo") || "demo";

      if (!category || !subcategory)
        return jsonError("category and subcategory required", 400);

      const baseDir = path.join(
        /*turbopackIgnore: true*/ VENUMITY_BASE,
        toKebabCase(category),
        toKebabCase(subcategory),
      );
      const candidates = [
        path.join(
          /*turbopackIgnore: true*/ baseDir,
          `${toKebabCase(demoName)}.tsx`,
        ),
        path.join(/*turbopackIgnore: true*/ baseDir, "demo.tsx"),
        path.join(/*turbopackIgnore: true*/ baseDir, "default.tsx"),
      ];
      const resolved = candidates.find((c) =>
        fs.existsSync(/*turbopackIgnore: true*/ c),
      );

      if (!resolved) return jsonError("Demo not found", 404);

      const rawCode = fs.readFileSync(
        /*turbopackIgnore: true*/ resolved,
        "utf-8",
      );
      const etag = `"${mtimeOf(resolved)}-${path.basename(resolved)}-raw"`;

      return jsonWithETag(request, { code: rawCode, isDemo: true }, etag);
    }

    if (action === "list") {
      const category = sp.get("category") || "";
      const subcategory = sp.get("subcategory") || "";
      if (!category || !subcategory)
        return jsonError("category and subcategory required", 400);

      const subPath = path.join(
        /*turbopackIgnore: true*/ VENUMITY_BASE,
        toKebabCase(category),
        toKebabCase(subcategory),
      );
      if (!fs.existsSync(/*turbopackIgnore: true*/ subPath)) {
        return NextResponse.json(
          { components: [] },
          { headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } },
        );
      }

      const out: Array<{
        name: string;
        code: string;
        isFolder: boolean;
        files?: Array<{ path: string; content: string }>;
      }> = [];

      for (const item of fs.readdirSync(/*turbopackIgnore: true*/ subPath, {
        withFileTypes: true,
      })) {
        if (item.isFile() && item.name.endsWith(".tsx")) {
          const flatFile = path.join(
            /*turbopackIgnore: true*/ subPath,
            item.name,
          );
          out.push({
            name: item.name.replace(/\.tsx$/, ""),
            code: fs.readFileSync(/*turbopackIgnore: true*/ flatFile, "utf-8"),
            isFolder: false,
          });
        } else if (item.isDirectory()) {
          const itemFolder = path.join(
            /*turbopackIgnore: true*/ subPath,
            item.name,
          );
          const indexPath = path.join(
            /*turbopackIgnore: true*/ itemFolder,
            "index.tsx",
          );
          if (fs.existsSync(/*turbopackIgnore: true*/ indexPath)) {
            out.push({
              name: item.name,
              code: fs.readFileSync(
                /*turbopackIgnore: true*/ indexPath,
                "utf-8",
              ),
              isFolder: true,
              files: readAllFiles(itemFolder, itemFolder),
            });
          }
        }
      }

      return NextResponse.json(
        { components: out },
        { headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } },
      );
    }

    if (action === "file") {
      const filePath = sp.get("path") || "";
      if (!filePath) return jsonError("path required", 400);
      const full = resolveInside(SOURCE_BASE, filePath);
      if (!full) return jsonError("Invalid path", 400);
      if (
        !fs.existsSync(/*turbopackIgnore: true*/ full) ||
        !fs.statSync(/*turbopackIgnore: true*/ full).isFile()
      ) {
        return jsonError("File not found", 404);
      }

      const etag = `"${mtimeOf(full)}-${path.basename(full)}"`;
      const content = fs.readFileSync(/*turbopackIgnore: true*/ full, "utf-8");

      return jsonWithETag(
        request,
        { content, name: path.basename(full), path: filePath },
        etag,
      );
    }

    if (action === "structure") {
      const p = sp.get("path") || "";
      const full = resolveInside(SOURCE_BASE, p);
      if (!full) return jsonError("Invalid path", 400);
      if (!fs.existsSync(/*turbopackIgnore: true*/ full)) {
        return jsonError("Path not found", 404);
      }

      const buildTree = (dir: string, rel: string): unknown => {
        const stats = fs.statSync(/*turbopackIgnore: true*/ dir);
        const node: Record<string, unknown> = {
          name: path.basename(dir),
          type: stats.isDirectory() ? "folder" : "file",
          path: path.relative(rel, dir).replace(/\\/g, "/"),
        };
        if (stats.isDirectory()) {
          node.children = fs
            .readdirSync(/*turbopackIgnore: true*/ dir, {
              withFileTypes: true,
            })
            .map((c) =>
              buildTree(path.join(/*turbopackIgnore: true*/ dir, c.name), rel),
            );
        }
        return node;
      };

      return NextResponse.json(buildTree(full, SOURCE_BASE), {
        headers: { ...CORS_HEADERS, "Cache-Control": "no-store" },
      });
    }

    if (action === "component-folder") {
      const filePath = sp.get("folderPath") || "";
      if (!filePath) return jsonError("folderPath required", 400);

      const folder = resolveInside(VENUMITY_BASE, filePath);
      if (!folder) return jsonError("Invalid folderPath", 400);
      if (
        !fs.existsSync(/*turbopackIgnore: true*/ folder) ||
        !fs.statSync(/*turbopackIgnore: true*/ folder).isDirectory()
      ) {
        return jsonError("Folder not found", 404);
      }

      const files = readAllFiles(folder, folder);
      const etag = `"${mtimeOf(folder)}-${filePath}-raw"`;

      return jsonWithETag(request, { isFolder: true, files }, etag);
    }

    if (action === "item-files") {
      const category = sp.get("category") || "";
      const subcategory = sp.get("subcategory") || "";
      const item = sp.get("item") || "";

      if (!category || !subcategory || !item)
        return jsonError("category, subcategory, item required", 400);

      const baseDir = path.join(
        /*turbopackIgnore: true*/ VENUMITY_BASE,
        toKebabCase(category),
        toKebabCase(subcategory),
      );

      const itemKebab = toKebabCase(item);
      const folderPath = path.join(
        /*turbopackIgnore: true*/ baseDir,
        itemKebab,
      );
      const flatFilePath = path.join(
        /*turbopackIgnore: true*/ baseDir,
        `${itemKebab}.tsx`,
      );

      if (
        fs.existsSync(/*turbopackIgnore: true*/ folderPath) &&
        fs.statSync(/*turbopackIgnore: true*/ folderPath).isDirectory()
      ) {
        const allFiles = readAllFiles(folderPath, folderPath);
        allFiles.sort((a, b) => {
          const aIsIndex =
            a.path === "index.tsx" || a.path.endsWith("/index.tsx");
          const bIsIndex =
            b.path === "index.tsx" || b.path.endsWith("/index.tsx");
          if (aIsIndex && !bIsIndex) return -1;
          if (!aIsIndex && bIsIndex) return 1;
          return a.path.localeCompare(b.path);
        });

        const entry = allFiles.find(
          (f) => f.path === "index.tsx" || f.path.endsWith("/index.tsx"),
        );

        const etag = `"${mtimeOf(folderPath)}-${itemKebab}-multi-raw"`;

        return jsonWithETag(
          request,
          {
            kind: "multi",
            entry: entry?.path || allFiles[0]?.path || "index.tsx",
            entryCode: entry?.content || allFiles[0]?.content || "",
            files: allFiles,
          },
          etag,
        );
      }

      if (
        fs.existsSync(/*turbopackIgnore: true*/ flatFilePath) &&
        fs.statSync(/*turbopackIgnore: true*/ flatFilePath).isFile()
      ) {
        const siblings = fs.existsSync(/*turbopackIgnore: true*/ baseDir)
          ? fs
              .readdirSync(/*turbopackIgnore: true*/ baseDir, {
                withFileTypes: true,
              })
              .filter(
                (f) =>
                  f.isFile() &&
                  f.name.endsWith(".tsx") &&
                  f.name !== `${itemKebab}.tsx` &&
                  f.name.replace(/\.tsx$/, "").startsWith(`${itemKebab}-`),
              )
              .map((f) => ({
                path: f.name,
                content: fs.readFileSync(
                  path.join(/*turbopackIgnore: true*/ baseDir, f.name),
                  "utf-8",
                ),
              }))
          : [];

        const primaryContent = fs.readFileSync(
          /*turbopackIgnore: true*/ flatFilePath,
          "utf-8",
        );
        const allFiles = [
          { path: `${itemKebab}.tsx`, content: primaryContent },
          ...siblings,
        ];
        const isMulti = allFiles.length > 1;
        const etag = `"${mtimeOf(flatFilePath)}-${itemKebab}-${isMulti ? "multi" : "single"}-raw"`;

        return jsonWithETag(
          request,
          {
            kind: isMulti ? "multi" : "single",
            entry: `${itemKebab}.tsx`,
            entryCode: primaryContent,
            files: allFiles,
          },
          etag,
        );
      }

      return jsonError("Item not found", 404);
    }

    if (action === "check") {
      const category = sp.get("category") || "";
      const subcategory = sp.get("subcategory") || "";
      const item = sp.get("item") || "";
      if (!item) return jsonError("item required", 400);

      const demoParts = [subcategory, item].filter(Boolean);
      const hasDemo =
        category.length > 0
          ? findComponent(VENUMITY_BASE, category, demoParts) !== null
          : false;
      const hasSource = findSourceWithFallback(item) !== null;

      return NextResponse.json(
        { hasDemo, hasSource },
        { headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } },
      );
    }

    return jsonError("Unknown action", 400);
  } catch (error) {
    console.error("Components API error:", error);
    return jsonError("Failed", 500);
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: CORS_HEADERS,
  });
}
