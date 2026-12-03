// registry/mdx-descriptions.server.ts
import "server-only";
import fs from "fs";
import path from "path";

export interface MdxCardOverride {
  title?: string;
  description?: string;
  tags?: string[];
}

function parseFrontmatterField(
  frontmatterBlock: string,
  fieldName: string,
): string | undefined {
  for (const line of frontmatterBlock.split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    if (key !== fieldName) continue;
    const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, "");
    return val || undefined;
  }
  return undefined;
}

function parseFrontmatterTags(frontmatterBlock: string): string[] | undefined {
  for (const line of frontmatterBlock.split(/\r?\n/)) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    if (line.slice(0, idx).trim() !== "tags") continue;

    const raw = line.slice(idx + 1).trim();
    const trimmed =
      raw.startsWith("[") && raw.endsWith("]") ? raw.slice(1, -1) : raw;
    const parsed = trimmed
      .split(",")
      .map((s) => s.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean);
    return parsed.length > 0 ? parsed : undefined;
  }
  return undefined;
}

export function getMdxDescriptionsMap(
  section: "components" | "primitives",
): Record<string, MdxCardOverride> {
  const baseDir = path.join(process.cwd(), "content", section);
  const overrides: Record<string, MdxCardOverride> = {};

  if (!fs.existsSync(baseDir) || !fs.statSync(baseDir).isDirectory()) {
    return overrides;
  }

  const walkDir = (currentDir: string, relParts: string[]) => {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walkDir(fullPath, [...relParts, entry.name]);
      } else if (entry.isFile() && entry.name.endsWith(".mdx")) {
        const subSlug = entry.name.replace(/\.mdx$/, "");
        const catSlug = relParts[0] || "";
        const key = catSlug ? `${catSlug}/${subSlug}` : subSlug;

        try {
          const raw = fs.readFileSync(fullPath, "utf8");
          const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
          if (!fmMatch) continue;

          const fmBlock = fmMatch[1];
          overrides[key] = {
            title: parseFrontmatterField(fmBlock, "title"),
            description: parseFrontmatterField(fmBlock, "description"),
            tags: parseFrontmatterTags(fmBlock),
          };
        } catch {
          // ignore unreadable MDX files
        }
      }
    }
  };

  walkDir(baseDir, []);
  return overrides;
}