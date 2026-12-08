// scripts/generate-llms.ts
import { toKebabCase } from "../utils/slug-kebab";
import { DOCS_DATA } from "../registry/site/docs";
import { RESOURCES } from "../registry/resources";
import { COMPONENTS } from "../registry/components";
import { PRIMITIVES } from "../registry/primitives";
import { CHANGELOGS } from "../registry/site/changelog";
import * as fs from "fs";
import * as path from "path";
import { website } from "@/lib/brand";

const SITE_URL = website;
const SHADCN_ADD_PREFIX = "npx shadcn@latest add @venumityui";

const totalComponents = COMPONENTS.reduce(
  (acc, cat) =>
    acc + cat.subcategories.reduce((sum, sub) => sum + sub.items.length, 0),
  0,
);
const totalPrimitives = PRIMITIVES.reduce(
  (acc, cat) =>
    acc + cat.subcategories.reduce((sum, sub) => sum + sub.items.length, 0),
  0,
);
const totalChangelogEntries = CHANGELOGS.reduce(
  (n, group) => n + group.items.length,
  0,
);
const totalResources = RESOURCES.reduce(
  (n, cat) => n + cat.pages.length,
  0,
);
const totalDocs = DOCS_DATA.reduce(
  (n, section) => n + section.pages.length,
  0,
);

function buildLlmsIndex(): string {
  const lines: string[] = [];

  lines.push("# Venumity UI");
  lines.push("");
  lines.push(
    `> Free, MIT-licensed React & Next.js component library — ${totalComponents} production-ready UI components, ${totalPrimitives} foundational primitives, ${totalResources} learning resources, and ${totalDocs} documentation guides built with TypeScript, Tailwind CSS 4, shadcn/ui, and Framer Motion.`,
  );
  lines.push("");
  lines.push(
    "Maintained by Vinayak Gore (@thevinayakgore). Component source is copied directly into the consumer's project — there is no compiled package to depend on, so every component is fully owned and editable once installed.",
  );
  lines.push("");

  lines.push("## Install");
  lines.push("");
  lines.push(
    `- [shadcn CLI installer](${SITE_URL}/docs/cli-guide): \`${SHADCN_ADD_PREFIX}/<component-name>\` installs a single component's source directly into the project`,
  );
  lines.push(
    `- [Registry namespace](${SITE_URL}/r/accordion.json): configured via \`"@venumityui": "${SITE_URL}/r/{name}.json"\` in \`components.json\``,
  );
  lines.push("");

  lines.push("## Machine-Readable Registry (MCP & shadcn)");
  lines.push("");
  lines.push(
    `- [shadcn registry JSON](${SITE_URL}/r/registry.json): shadcn-schema-compatible registry manifest.`,
  );
  lines.push(
    `- [MCP endpoint](${SITE_URL}/api/registry/mcp): AI coding assistants can call \`search_components\`, \`get_component\`, and \`list_categories\`.`,
  );
  lines.push(
    `- [Static MCP JSON](${SITE_URL}/mcp.json): build-time static MCP JSON registry.`,
  );
  lines.push(
    `- [Component registry JSON](${SITE_URL}/api/registry/components): raw component metadata over HTTP.`,
  );
  lines.push(
    `- [Agent index](${SITE_URL}/agent-index.json): full structured index of components, primitives, thumbnails, docs, resources, and changelog.`,
  );
  lines.push("");

  lines.push("## Components");
  lines.push("");
  lines.push(
    `- [Browse all components](${SITE_URL}/components): human-facing component browser, organized by category`,
  );
  for (const cat of COMPONENTS) {
    const count = cat.subcategories.reduce(
      (s, sub) => s + sub.items.length,
      0,
    );
    lines.push(
      `- [${cat.name}](${SITE_URL}/components): ${count} components${
        cat.tags?.length ? ` — ${cat.tags.slice(0, 4).join(", ")}` : ""
      }`,
    );
  }
  lines.push("");

  lines.push("## Primitives");
  lines.push("");
  lines.push(
    `- [Browse all primitives](${SITE_URL}/primitives): foundational, lower-level building blocks`,
  );
  for (const cat of PRIMITIVES) {
    const count = cat.subcategories.reduce(
      (s, sub) => s + sub.items.length,
      0,
    );
    lines.push(
      `- [${cat.name}](${SITE_URL}/primitives): ${count} primitives${
        cat.tags?.length ? ` — ${cat.tags.slice(0, 4).join(", ")}` : ""
      }`,
    );
  }
  lines.push("");

  lines.push("## Documentation");
  lines.push("");
  for (const section of DOCS_DATA) {
    for (const page of section.pages) {
      const docSlug =
        (page as { slug?: string }).slug || toKebabCase(page.page);
      lines.push(`- [${page.page}](${SITE_URL}/docs/${docSlug})`);
    }
  }
  lines.push("");

  lines.push("## Resources");
  lines.push("");
  for (const category of RESOURCES) {
    if (category.pages.length > 0) {
      lines.push(
        `- [${category.name}](${SITE_URL}/resources): ${category.pages.length} guide(s)`,
      );
    }
  }
  lines.push("");

  lines.push("## Optional");
  lines.push("");
  lines.push(
    `- [Changelog](${SITE_URL}/changelog): version history, ${totalChangelogEntries} entries`,
  );
  lines.push(
    `- [Full detail dump](${SITE_URL}/llms-full.txt): every component, primitive, doc, resource, and changelog entry inlined in full markdown`,
  );
  lines.push("");

  return lines.join("\n");
}

function buildLlmsFull(): string {
  const lines: string[] = [
    "# Venumity UI – Complete Reference",
    "",
    `> Free, MIT-licensed React/Next.js component library with ${totalComponents} production-ready UI components, ${totalPrimitives} primitives, ${totalResources} resources, and ${totalDocs} docs.`,
    "",
    "## Quick Facts",
    "",
    `- **Website:** ${SITE_URL}`,
    "- **GitHub:** https://github.com/thevinayakgore/ui.venumity",
    "- **NPM Package:** https://www.npmjs.com/package/venumityui",
    "- **Creator:** Vinayak Gore (@thevinayakgore)",
    "- **License:** MIT",
    `- **Counts:** ${totalComponents} components, ${totalPrimitives} primitives, ${totalResources} resources, ${totalDocs} docs, ${totalChangelogEntries} changelog entries`,
    "",
    "## Component Library Structure",
    "",
  ];

  for (const cat of COMPONENTS) {
    lines.push(`### ${cat.name}`, "");
    for (const sub of cat.subcategories) {
      const desc =
        sub.description || `${sub.items.length} components available`;
      lines.push(`#### ${sub.name}`, "");
      lines.push(`**URL:** ${SITE_URL}/components/${cat.slug}/${sub.slug}`);
      lines.push(`**Description:** ${desc}`);
      lines.push(`**Components:** ${sub.items.length}`, "");

      for (const item of sub.items) {
        lines.push(
          `- **${item.itemName}** (\`${item.slug}\`) — \`${SHADCN_ADD_PREFIX}/${item.slug}\` — ${SITE_URL}/components/${cat.slug}/${sub.slug}`,
        );
      }
      lines.push("");
    }
  }

  lines.push("---", "", "## Primitives", "");
  for (const cat of PRIMITIVES) {
    lines.push(`### ${cat.name}`, "");
    for (const sub of cat.subcategories) {
      const desc =
        sub.description || `${sub.items.length} primitives available`;
      lines.push(`#### ${sub.name}`, "");
      lines.push(`**URL:** ${SITE_URL}/primitives/${cat.slug}/${sub.slug}`);
      lines.push(`**Description:** ${desc}`);
      lines.push(`**Primitives:** ${sub.items.length}`, "");

      for (const item of sub.items) {
        lines.push(
          `- **${item.itemName}** (\`${item.slug}\`) — \`${SHADCN_ADD_PREFIX}/${item.slug}\` — ${SITE_URL}/primitives/${cat.slug}/${sub.slug}`,
        );
      }
      lines.push("");
    }
  }

  lines.push("---", "", "## Resources (Guides, Tutorials, Cheat Sheets)", "");
  for (const category of RESOURCES) {
    lines.push(`### ${category.name}`, "");
    for (const page of category.pages) {
      const slug =
        (page as { slug?: string }).slug || toKebabCase(page.title);
      const description = page.description ? ` — ${page.description}` : "";
      lines.push(
        `- **${page.title}** — ${SITE_URL}/resources/${category.slug}/${slug}${description}`,
      );
    }
    lines.push("");
  }

  lines.push("---", "", "## Documentation", "");
  for (const section of DOCS_DATA) {
    lines.push(`### ${section.title}`);
    for (const page of section.pages) {
      const docSlug =
        (page as { slug?: string }).slug || toKebabCase(page.page);
      lines.push(`- **${page.page}** — ${SITE_URL}/docs/${docSlug}`);
    }
    lines.push("");
  }

  lines.push("---", "", "## Changelog", "");
  for (const group of CHANGELOGS) {
    lines.push(`### ${group.year}`);
    for (const entry of group.items) {
      lines.push(
        `- **${entry.title}** — ${entry.date} — ${SITE_URL}/changelog`,
      );
    }
    lines.push("");
  }

  return lines.join("\n");
}

const publicDir = path.join(process.cwd(), "public");
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}
fs.writeFileSync(path.join(publicDir, "llms.txt"), buildLlmsIndex(), "utf-8");
fs.writeFileSync(
  path.join(publicDir, "llms-full.txt"),
  buildLlmsFull(),
  "utf-8",
);

console.log(
  "✅ llms.txt (index) and llms-full.txt (complete) generated successfully!",
);
console.log(`📊 Total components: ${totalComponents}`);
console.log(`🧩 Total primitives: ${totalPrimitives}`);
console.log(`📚 Total resources: ${totalResources}`);
console.log(`📖 Total docs: ${totalDocs}`);
console.log(`🗓️  Total changelog entries: ${totalChangelogEntries}`);