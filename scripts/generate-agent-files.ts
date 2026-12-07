// scripts/generate-agent-files.ts
import fs from "fs";
import path from "path";
import { FAQ_DATA } from "../registry/site/faq";
import { DOCS_DATA } from "../registry/site/docs";
import { toKebabCase } from "../utils/slug-kebab";
import { PRIMITIVES } from "../registry/primitives";
import { COMPONENTS } from "../registry/components";
import { CHANGELOGS } from "../registry/site/changelog";
import { RESOURCES as RESOURCE_CATEGORIES } from "../registry/resources";

const SITE_URL = "https://ui.venumity.com";
const CLI_COMMAND = "npx venumityui@latest";
const SHADCN_ADD_PREFIX = "npx shadcn@latest add @venumityui";
const AUTHOR = "Vinayak Gore";
const AUTHOR_GITHUB = "https://github.com/thevinayakgore";
const REPO_URL = "https://github.com/thevinayakgore/ui.venumity";
const LICENSE = "MIT";
const LAST_UPDATED = new Date().toISOString().split("T")[0];

const FLAT_CHANGELOG = CHANGELOGS.flatMap((group) => group.items);
const TOTAL_DOCS = DOCS_DATA.reduce((n, s) => n + s.pages.length, 0);
const TOTAL_RESOURCES = RESOURCE_CATEGORIES.reduce(
  (n, c) => n + c.pages.length,
  0,
);

interface ComponentRecord {
  itemName: string;
  slug: string;
  category: string;
  categorySlug: string;
  subcategory: string;
  subcategorySlug: string;
  kind: "variant" | "multi";
  description: string;
  tags: string[];
  techs: string[];
  installCommand: string;
  shadcnInstallCommand: string;
  pageUrl: string;
  previewUrl: string;
  thumbnailUrl: string;
  folderPath: string;
  githubUsername?: string;
}

interface PrimitiveRecord {
  itemName: string;
  slug: string;
  category: string;
  categorySlug: string;
  subcategory: string;
  subcategorySlug: string;
  description: string;
  tags: string[];
  techs: string[];
  installCommand: string;
  shadcnInstallCommand: string;
  pageUrl: string;
  previewUrl: string;
  thumbnailUrl: string;
}

function getResourceSlug(page: { title: string; slug?: string }): string {
  return page.slug || toKebabCase(page.title);
}

function getDocSlug(page: { page: string; slug?: string }): string {
  return page.slug || toKebabCase(page.page);
}

function listThumbnails(): string[] {
  const dir = path.join(process.cwd(), "public", "thumbnails");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter(
      (e) =>
        e.isFile() &&
        e.name.toLowerCase().endsWith(".webp") &&
        !e.name.startsWith("."),
    )
    .map((e) => e.name.replace(/\.webp$/i, ""))
    .sort();
}

function resolveThumbnailPath(
  categorySlug: string,
  subcategorySlug: string,
  subcategoryThumb: string | undefined,
  itemSlug: string,
  availableThumbnails: string[],
): string {
  const candidates = [
    subcategoryThumb,
    itemSlug,
    subcategorySlug,
    categorySlug,
  ].filter(Boolean) as string[];

  for (const candidate of candidates) {
    const clean = toKebabCase(candidate.replace(/\.webp$/i, ""));
    if (availableThumbnails.includes(clean)) {
      return `/thumbnails/${clean}.webp`;
    }
  }

  return "/bg.webp";
}

function collectComponents(availableThumbnails: string[]): ComponentRecord[] {
  const records: ComponentRecord[] = [];

  COMPONENTS.forEach((category) => {
    const categorySlug = category.slug;

    category.subcategories.forEach((subcategory) => {
      const subcategorySlug = subcategory.slug;
      const kind = subcategory.kind ?? "variant";

      subcategory.items.forEach((item) => {
        const slug = item.slug;
        const description =
          subcategory.description ||
          `${item.itemName} — a production-ready ${subcategory.name.toLowerCase()} component from Venumity UI.`;

        const thumbnailPath = resolveThumbnailPath(
          categorySlug,
          subcategorySlug,
          subcategory.thumbnail,
          slug,
          availableThumbnails,
        );

        records.push({
          itemName: item.itemName,
          slug,
          category: category.name,
          categorySlug,
          subcategory: subcategory.name,
          subcategorySlug,
          kind,
          description,
          tags: item.tags || subcategory.tags || [],
          techs: item.techs ||
            subcategory.techs || ["Next.js", "TypeScript", "Tailwind CSS"],
          installCommand: `${SHADCN_ADD_PREFIX}/${slug}`,
          shadcnInstallCommand: `${SHADCN_ADD_PREFIX}/${slug}`,
          pageUrl: `${SITE_URL}/components/${categorySlug}/${subcategorySlug}`,
          previewUrl: `${SITE_URL}/preview/${categorySlug}/${subcategorySlug}/${slug}`,
          thumbnailUrl: `${SITE_URL}${thumbnailPath}`,
          folderPath:
            item.folderPath ||
            (kind === "multi"
              ? `${categorySlug}/${subcategorySlug}/${slug}`
              : `${categorySlug}/${subcategorySlug}`),
          githubUsername: item.githubUsername,
        });
      });
    });
  });

  return records;
}

function collectPrimitives(availableThumbnails: string[]): PrimitiveRecord[] {
  const records: PrimitiveRecord[] = [];

  PRIMITIVES.forEach((category) => {
    const categorySlug = category.slug;

    category.subcategories.forEach((subcategory) => {
      const subcategorySlug = subcategory.slug;

      subcategory.items.forEach((item) => {
        const slug = item.slug;
        const description =
          subcategory.description ||
          `${item.itemName} — a foundational ${subcategory.name.toLowerCase()} primitive from Venumity UI.`;

        const thumbnailPath = resolveThumbnailPath(
          categorySlug,
          subcategorySlug,
          subcategory.thumbnail,
          slug,
          availableThumbnails,
        );

        records.push({
          itemName: item.itemName,
          slug,
          category: category.name,
          categorySlug,
          subcategory: subcategory.name,
          subcategorySlug,
          description,
          tags: item.tags || subcategory.tags || [],
          techs: item.techs ||
            subcategory.techs || ["Next.js", "TypeScript", "Tailwind CSS"],
          installCommand: `${SHADCN_ADD_PREFIX}/${slug}`,
          shadcnInstallCommand: `${SHADCN_ADD_PREFIX}/${slug}`,
          pageUrl: `${SITE_URL}/primitives/${categorySlug}/${subcategorySlug}`,
          previewUrl: `${SITE_URL}/preview/${categorySlug}/${subcategorySlug}/${slug}`,
          thumbnailUrl: `${SITE_URL}${thumbnailPath}`,
        });
      });
    });
  });

  return records;
}

function stripFaqAnswer(answer: string): string {
  return answer
    .replace(/<[^>]*>/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function buildShadcnRegistryJson(
  components: ComponentRecord[],
  primitives: PrimitiveRecord[],
) {
  const items = [
    ...components.map((c) => ({
      name: c.slug,
      type: "registry:ui" as const,
      title: c.itemName,
      description: c.description,
      categories: [c.categorySlug, c.subcategorySlug],
      dependencies: ["lucide-react", "framer-motion"],
      registryDependencies: [],
      files: [
        {
          path: `components/venumity/${c.categorySlug}/${c.subcategorySlug}/${c.slug}.tsx`,
          type: "registry:ui" as const,
          target: `components/venumity/${c.slug}.tsx`,
        },
      ],
    })),
    ...primitives.map((p) => ({
      name: p.slug,
      type: "registry:ui" as const,
      title: p.itemName,
      description: p.description,
      categories: [p.categorySlug, p.subcategorySlug],
      dependencies: ["lucide-react"],
      registryDependencies: [],
      files: [
        {
          path: `components/venumity/${p.categorySlug}/${p.subcategorySlug}/${p.slug}.tsx`,
          type: "registry:ui" as const,
          target: `components/venumity/${p.slug}.tsx`,
        },
      ],
    })),
  ];

  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "venumity-ui",
    homepage: SITE_URL,
    items,
  };
}

function buildMcpIndex(
  components: ComponentRecord[],
  primitives: PrimitiveRecord[],
) {
  const generatedAt = new Date().toISOString();

  const compactComponents = components.map((c) => ({
    name: c.itemName,
    slug: c.slug,
    kind: c.kind,
    category: c.category,
    categorySlug: c.categorySlug,
    subcategory: c.subcategory,
    subcategorySlug: c.subcategorySlug,
    description: c.description,
    tags: c.tags,
    techs: c.techs,
    install: c.installCommand,
    shadcnInstall: c.shadcnInstallCommand,
    source: c.pageUrl,
    preview: c.previewUrl,
    thumbnail: c.thumbnailUrl,
    author: c.githubUsername,
  }));

  const compactPrimitives = primitives.map((p) => ({
    name: p.itemName,
    slug: p.slug,
    category: p.category,
    categorySlug: p.categorySlug,
    subcategory: p.subcategory,
    subcategorySlug: p.subcategorySlug,
    description: p.description,
    tags: p.tags,
    techs: p.techs,
    install: p.installCommand,
    shadcnInstall: p.shadcnInstallCommand,
    source: p.pageUrl,
    preview: p.previewUrl,
    thumbnail: p.thumbnailUrl,
  }));

  const categories = Array.from(new Set(components.map((c) => c.category))).map(
    (name) => {
      const inCat = components.filter((c) => c.category === name);
      return {
        name,
        slug: inCat[0]?.categorySlug || toKebabCase(name),
        count: inCat.length,
        subcategories: Array.from(new Set(inCat.map((c) => c.subcategory))),
      };
    },
  );

  const primitiveCategories = Array.from(
    new Set(primitives.map((p) => p.category)),
  ).map((name) => {
    const inCat = primitives.filter((p) => p.category === name);
    return {
      name,
      slug: inCat[0]?.categorySlug || toKebabCase(name),
      count: inCat.length,
      subcategories: Array.from(new Set(inCat.map((p) => p.subcategory))),
    };
  });

  return {
    schema_version: "1.0",
    protocol: "mcp",
    name: "venumity-ui",
    title: "Venumity UI Component Registry",
    description:
      "Open-source React + Next.js + Tailwind CSS component library with copy-paste components and primitives. Use `search_components` to find components by category, tag, or tech, and `get_component` to fetch full metadata for one component.",
    version: generatedAt.split("T")[0],
    homepage: SITE_URL,
    repository: REPO_URL,
    license: LICENSE,
    author: {
      name: AUTHOR,
      url: AUTHOR_GITHUB,
    },
    tools: [
      {
        name: "search_components",
        description:
          "Search the Venumity UI registry for components and primitives. Filter by free-text query (matches name and description), category, subcategory, tag, or tech stack.",
        inputSchema: {
          type: "object",
          properties: {
            query: { type: "string" },
            category: { type: "string" },
            subcategory: { type: "string" },
            tag: { type: "string" },
            tech: { type: "string" },
            kind: { type: "string", enum: ["component", "primitive"] },
            limit: { type: "integer", minimum: 1, maximum: 100, default: 20 },
          },
          additionalProperties: false,
        },
      },
      {
        name: "get_component",
        description:
          "Fetch full metadata for a single Venumity UI component or primitive by its kebab-case slug.",
        inputSchema: {
          type: "object",
          properties: {
            slug: { type: "string" },
            kind: {
              type: "string",
              enum: ["component", "primitive"],
              default: "component",
            },
          },
          required: ["slug"],
          additionalProperties: false,
        },
      },
      {
        name: "list_categories",
        description:
          "Return every category and subcategory in the registry with component counts.",
        inputSchema: {
          type: "object",
          properties: {},
          additionalProperties: false,
        },
      },
    ],
    data: {
      categories,
      primitiveCategories,
      components: compactComponents,
      primitives: compactPrimitives,
    },
    counts: {
      components: components.length,
      primitives: primitives.length,
      totalItems: components.length + primitives.length,
      categories: categories.length,
      primitiveCategories: primitiveCategories.length,
      docs: TOTAL_DOCS,
      resources: TOTAL_RESOURCES,
      changelog: FLAT_CHANGELOG.length,
    },
    generatedAt,
  };
}

function buildAgentsMd(
  components: ComponentRecord[],
  primitives: PrimitiveRecord[],
  thumbnails: string[],
): string {
  const categories = Array.from(
    new Set(components.map((c) => c.category)),
  ).sort();
  const primitiveCategories = Array.from(
    new Set(primitives.map((p) => p.category)),
  ).sort();

  const lines: string[] = [
    "# AGENTS.md — Venumity UI",
    "",
    "> Instructions for AI coding agents working in or referencing the **Venumity UI** ecosystem.",
    "> This file is auto-generated. Do not edit manually. Run `npm run generate-agents` to regenerate.",
    "",
    "---",
    "",
    "## What is Venumity UI?",
    "",
    "Venumity UI is an **MIT-licensed, open-source React component library** built with:",
    "- **Next.js** (App Router)",
    "- **TypeScript** (strict)",
    "- **Tailwind CSS**",
    "- **shadcn/ui** (Radix primitives)",
    "- **Framer Motion / motion** (animations)",
    "",
    `**Website:** ${SITE_URL}`,
    `**GitHub:** ${REPO_URL}`,
    `**Author:** ${AUTHOR} (${AUTHOR_GITHUB})`,
    `**License:** ${LICENSE}`,
    `**Last updated:** ${LAST_UPDATED}`,
    `**Total components:** ${components.length}`,
    `**Total primitives:** ${primitives.length}`,
    `**Total resources:** ${TOTAL_RESOURCES}`,
    `**Total docs:** ${TOTAL_DOCS}`,
    `**Total thumbnails:** ${thumbnails.length}`,
    "",
    "---",
    "",
    "## How to install components",
    "",
    "```bash",
    `${SHADCN_ADD_PREFIX}/<component-slug>`,
    `${CLI_COMMAND} add <component-slug>`,
    "```",
    "",
    "---",
    "",
    "## Available component categories",
    "",
  ];

  categories.forEach((cat) => {
    const count = components.filter((c) => c.category === cat).length;
    lines.push(`- **${cat}** — ${count} component${count === 1 ? "" : "s"}`);
  });

  lines.push("", "---", "", "## Available primitive categories", "");
  primitiveCategories.forEach((cat) => {
    const count = primitives.filter((p) => p.category === cat).length;
    lines.push(`- **${cat}** — ${count} primitive${count === 1 ? "" : "s"}`);
  });

  lines.push("", "---", "", "## Component catalog", "");
  categories.forEach((cat) => {
    lines.push(`### ${cat}`, "");
    components
      .filter((c) => c.category === cat)
      .forEach((c) => {
        lines.push(`#### ${c.itemName}`);
        lines.push(`- **Slug:** \`${c.slug}\``);
        lines.push(`- **Kind:** ${c.kind}`);
        lines.push(`- **Subcategory:** ${c.subcategory}`);
        lines.push(`- **Description:** ${c.description}`);
        lines.push(`- **Install:** \`${c.installCommand}\``);
        lines.push(`- **shadcn CLI:** \`${c.shadcnInstallCommand}\``);
        lines.push(`- **Docs:** ${c.pageUrl}`);
        lines.push(`- **Preview:** ${c.previewUrl}`);
        lines.push(`- **Thumbnail:** ${c.thumbnailUrl}`);
        if (c.tags.length > 0) lines.push(`- **Tags:** ${c.tags.join(", ")}`);
        lines.push("");
      });
  });

  lines.push("---", "", "## Primitive catalog", "");
  primitiveCategories.forEach((cat) => {
    lines.push(`### ${cat}`, "");
    primitives
      .filter((p) => p.category === cat)
      .forEach((p) => {
        lines.push(`#### ${p.itemName}`);
        lines.push(`- **Slug:** \`${p.slug}\``);
        lines.push(`- **Subcategory:** ${p.subcategory}`);
        lines.push(`- **Description:** ${p.description}`);
        lines.push(`- **Install:** \`${p.installCommand}\``);
        lines.push(`- **shadcn CLI:** \`${p.shadcnInstallCommand}\``);
        lines.push(`- **Docs:** ${p.pageUrl}`);
        lines.push(`- **Preview:** ${p.previewUrl}`);
        lines.push(`- **Thumbnail:** ${p.thumbnailUrl}`);
        if (p.tags.length > 0) lines.push(`- **Tags:** ${p.tags.join(", ")}`);
        lines.push("");
      });
  });

  lines.push("---", "", "## Documentation & resources", "");
  DOCS_DATA.forEach((section) => {
    lines.push(`### ${section.title}`);
    section.pages.forEach((page) => {
      const docSlug = getDocSlug(page);
      lines.push(`- [${page.page}](${SITE_URL}/docs/${docSlug})`);
    });
    lines.push("");
  });

  lines.push("### Learning Resources", "");
  RESOURCE_CATEGORIES.forEach((cat) => {
    lines.push(`#### ${cat.name}`);
    cat.pages.forEach((page) => {
      const pageSlug = getResourceSlug(page);
      lines.push(
        `- [${page.title}](${SITE_URL}/resources/${cat.slug}/${pageSlug})`,
      );
    });
    lines.push("");
  });

  if (FAQ_DATA && FAQ_DATA.length > 0) {
    lines.push("---", "", "## Frequently Asked Questions (FAQ)", "");
    FAQ_DATA.forEach((faq, idx) => {
      lines.push(
        `### Q${idx + 1}: ${faq.question}`,
        "",
        stripFaqAnswer(faq.answer),
        "",
      );
    });
  }

  lines.push(
    "---",
    "",
    "## Machine-readable indexes",
    "",
    `- **llms.txt:** ${SITE_URL}/llms.txt`,
    `- **llms-full.txt:** ${SITE_URL}/llms-full.txt`,
    `- **shadcn registry JSON:** ${SITE_URL}/registry.json`,
    `- **Registry JSON:** ${SITE_URL}/api/registry/components`,
    `- **Thumbnails JSON:** ${SITE_URL}/api/thumbnails`,
    `- **Agent index:** ${SITE_URL}/agent-index.json`,
    `- **MCP endpoint:** ${SITE_URL}/api/registry/mcp`,
    `- **MCP static JSON:** ${SITE_URL}/mcp.json`,
    `- **Sitemap:** ${SITE_URL}/sitemap.xml`,
    "",
    `_Generated on ${LAST_UPDATED}. Do not edit manually._`,
    "",
  );

  return lines.join("\n");
}

function buildClaudeMd(
  components: ComponentRecord[],
  primitives: PrimitiveRecord[],
  thumbnails: string[],
): string {
  const categories = Array.from(
    new Set(components.map((c) => c.category)),
  ).sort();
  const primitiveCategories = Array.from(
    new Set(primitives.map((p) => p.category)),
  ).sort();

  return [
    "# CLAUDE.md — Venumity UI",
    "",
    "> Persistent context for Claude Code. Auto-generated — do not edit manually.",
    "",
    "## Project Overview",
    "",
    `- **Website:** ${SITE_URL}`,
    `- **GitHub:** ${REPO_URL}`,
    `- **Author:** ${AUTHOR} (${AUTHOR_GITHUB})`,
    `- **License:** ${LICENSE}`,
    `- **Components:** ${components.length}`,
    `- **Primitives:** ${primitives.length}`,
    `- **Resources:** ${TOTAL_RESOURCES}`,
    `- **Docs:** ${TOTAL_DOCS}`,
    `- **Thumbnails:** ${thumbnails.length}`,
    "",
    "## Component Categories",
    "",
    ...categories.map(
      (cat) =>
        `- **${cat}** (${components.filter((c) => c.category === cat).length})`,
    ),
    "",
    "## Primitive Categories",
    "",
    ...primitiveCategories.map(
      (cat) =>
        `- **${cat}** (${primitives.filter((p) => p.category === cat).length})`,
    ),
    "",
    `_Generated on ${LAST_UPDATED}._`,
    "",
  ].join("\n");
}

function buildAgentIndex(
  components: ComponentRecord[],
  primitives: PrimitiveRecord[],
  thumbnails: string[],
) {
  return {
    site: "Venumity UI",
    url: SITE_URL,
    author: AUTHOR,
    authorUrl: AUTHOR_GITHUB,
    license: LICENSE,
    generatedAt: new Date().toISOString(),
    cli: {
      command: CLI_COMMAND,
      install: `${SHADCN_ADD_PREFIX}/<slug>`,
      shadcnInstall: `${SHADCN_ADD_PREFIX}/<slug>`,
    },
    counts: {
      components: components.length,
      primitives: primitives.length,
      totalItems: components.length + primitives.length,
      thumbnails: thumbnails.length,
      categories: new Set(components.map((c) => c.categorySlug)).size,
      primitiveCategories: new Set(primitives.map((p) => p.categorySlug)).size,
      faqs: FAQ_DATA.length,
      docs: TOTAL_DOCS,
      resources: TOTAL_RESOURCES,
      changelog: FLAT_CHANGELOG.length,
    },
    endpoints: {
      llms: `${SITE_URL}/llms.txt`,
      llmsFull: `${SITE_URL}/llms-full.txt`,
      shadcnRegistry: `${SITE_URL}/registry.json`,
      registry: `${SITE_URL}/api/registry/components`,
      mcp: `${SITE_URL}/api/registry/mcp`,
      mcpStatic: `${SITE_URL}/mcp.json`,
      thumbnails: `${SITE_URL}/api/thumbnails`,
      sitemap: `${SITE_URL}/sitemap.xml`,
    },
    docs: DOCS_DATA.flatMap((section) =>
      section.pages.map((page) => ({
        section: section.title,
        title: page.page,
        url: `${SITE_URL}/docs/${getDocSlug(page)}`,
        tags: page.tags ?? [],
      })),
    ),
    resources: RESOURCE_CATEGORIES.flatMap((cat) =>
      cat.pages.map((page) => ({
        category: cat.name,
        categorySlug: cat.slug,
        title: page.title,
        description: page.description ?? "",
        url: `${SITE_URL}/resources/${cat.slug}/${getResourceSlug(page)}`,
        tags: page.tags ?? [],
      })),
    ),
    changelog: FLAT_CHANGELOG.map((entry) => ({
      title: entry.title,
      date: entry.date,
      url: `${SITE_URL}/changelog`,
    })),
    faq: FAQ_DATA.map((f) => ({
      question: f.question,
      answer: stripFaqAnswer(f.answer),
    })),
    components,
    primitives,
    thumbnails,
  };
}

function main() {
  console.log("[agents] Collecting registry data...");
  const thumbnails = listThumbnails();
  const components = collectComponents(thumbnails);
  const primitives = collectPrimitives(thumbnails);

  console.log(
    `[agents] Found ${components.length} components, ${primitives.length} primitives, ${TOTAL_RESOURCES} resources, ${TOTAL_DOCS} docs, ${thumbnails.length} thumbnails, ${FAQ_DATA.length} FAQs, ${FLAT_CHANGELOG.length} changelog entries.`,
  );

  const root = process.cwd();
  const publicDir = path.join(root, "public");
  
  const publicRDir = path.join(publicDir, "r");
  if (!fs.existsSync(publicRDir)) {
    fs.mkdirSync(publicRDir, { recursive: true });
  }

  const registryJsonString = JSON.stringify(
    buildShadcnRegistryJson(components, primitives),
    null,
    2,
  );

  fs.writeFileSync(
    path.join(publicDir, "registry.json"),
    registryJsonString,
    "utf-8",
  );
  console.log("[agents] ✅ Wrote public/registry.json");

  fs.writeFileSync(
    path.join(publicRDir, "registry.json"),
    registryJsonString,
    "utf-8",
  );
  console.log("[agents] ✅ Wrote public/r/registry.json");

  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  fs.writeFileSync(
    path.join(root, "AGENTS.md"),
    buildAgentsMd(components, primitives, thumbnails),
    "utf-8",
  );
  console.log("[agents] ✅ Wrote AGENTS.md");

  fs.writeFileSync(
    path.join(root, "CLAUDE.md"),
    buildClaudeMd(components, primitives, thumbnails),
    "utf-8",
  );
  console.log("[agents] ✅ Wrote CLAUDE.md");

  fs.writeFileSync(
    path.join(publicDir, "agent-index.json"),
    JSON.stringify(
      buildAgentIndex(components, primitives, thumbnails),
      null,
      2,
    ),
    "utf-8",
  );
  console.log("[agents] ✅ Wrote public/agent-index.json");

  fs.writeFileSync(
    path.join(publicDir, "mcp.json"),
    JSON.stringify(buildMcpIndex(components, primitives), null, 2),
    "utf-8",
  );
  console.log("[agents] ✅ Wrote public/mcp.json");

  fs.writeFileSync(
    path.join(publicDir, "registry.json"),
    JSON.stringify(buildShadcnRegistryJson(components, primitives), null, 2),
    "utf-8",
  );
  console.log("[agents] ✅ Wrote public/registry.json");

  console.log("[agents] 🎉 Done.");
}

main();
