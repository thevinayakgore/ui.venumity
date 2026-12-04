// app/api/registry/mcp/route.ts
import fs from "fs";
import path from "path";
import { McpIndex } from "@/types";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept",
};

let cachedIndex: McpIndex | null = null;
let cachedMtimeMs = 0;

function loadIndex(): McpIndex | null {
  try {
    const filePath = path.join(process.cwd(), "public", "mcp.json");
    const stat = fs.statSync(filePath);
    if (cachedIndex && cachedMtimeMs === stat.mtimeMs) {
      return cachedIndex;
    }
    const raw = fs.readFileSync(filePath, "utf-8");
    cachedIndex = JSON.parse(raw) as McpIndex;
    cachedMtimeMs = stat.mtimeMs;
    return cachedIndex;
  } catch {
    return null;
  }
}

export async function GET() {
  const index = loadIndex();
  if (!index) {
    return NextResponse.json(
      { error: "Registry not generated. Run `npm run generate-agents`." },
      { status: 503, headers: CORS_HEADERS },
    );
  }

  return NextResponse.json(
    {
      protocol: "mcp",
      version: "1.0",
      name: "ui.venumity",
      description: `${index.data.components.length} React components and ${index.data.primitives.length} primitives`,
      tools: index.tools.map((t) => ({
        name: t.name,
        description: t.description,
        inputSchema: t.inputSchema,
      })),
      counts: {
        ...index.counts,
        components: index.data.components.length,
        primitives: index.data.primitives.length,
        totalItems:
          index.data.components.length + index.data.primitives.length,
      },
      generatedAt: index.generatedAt,
    },
    {
      headers: {
        ...CORS_HEADERS,
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    },
  );
}

export async function POST(request: NextRequest) {
  const index = loadIndex();
  if (!index) {
    return NextResponse.json(
      { error: "Registry not generated." },
      { status: 503, headers: CORS_HEADERS },
    );
  }

  let body: { method?: string; params?: Record<string, unknown> };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400, headers: CORS_HEADERS },
    );
  }

  const { method, params = {} } = body;

  if (method === "search_components" || method === "tools/call") {
    const toolName =
      method === "tools/call" ? (params.name as string) : method;

    if (toolName === "search_components") {
      const {
        query,
        category,
        subcategory,
        tag,
        limit = 20,
      } = (params.arguments ?? params) as {
        query?: string;
        category?: string;
        subcategory?: string;
        tag?: string;
        limit?: number;
      };

      const q = query?.toLowerCase().trim();

      let results = [
        ...index.data.components.map((c) => ({ ...c, kind: "component" })),
        ...index.data.primitives.map((p) => ({ ...p, kind: "primitive" })),
      ];

      if (category) {
        results = results.filter((c) => c.categorySlug === category);
      }
      if (subcategory) {
        results = results.filter((c) => c.subcategorySlug === subcategory);
      }
      if (tag) {
        const t = tag.toLowerCase();
        results = results.filter(
          (c) =>
            Array.isArray(c.tags) &&
            c.tags.some((x: string) => x.toLowerCase() === t),
        );
      }
      if (q) {
        results = results.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            (c.description && c.description.toLowerCase().includes(q)),
        );
      }

      const capped = results.slice(0, Math.max(1, Math.min(limit, 100)));

      return NextResponse.json(
        {
          result: {
            total: results.length,
            returned: capped.length,
            components: capped,
          },
        },
        { headers: CORS_HEADERS },
      );
    }

    if (toolName === "get_component") {
      const { slug, kind = "component" } = (params.arguments ?? params) as {
        slug?: string;
        kind?: string;
      };
      if (!slug) {
        return NextResponse.json(
          { error: "Missing required field: slug" },
          { status: 400, headers: CORS_HEADERS },
        );
      }

      const list =
        kind === "primitive" ? index.data.primitives : index.data.components;
      const component = list.find((c) => c.slug === slug);

      if (!component) {
        return NextResponse.json(
          { error: `No ${kind} found for slug "${slug}"` },
          { status: 404, headers: CORS_HEADERS },
        );
      }
      return NextResponse.json(
        { result: component },
        { headers: CORS_HEADERS },
      );
    }

    if (toolName === "list_categories") {
      return NextResponse.json(
        { result: index.data.categories },
        { headers: CORS_HEADERS },
      );
    }

    return NextResponse.json(
      { error: `Unknown tool: ${toolName}` },
      { status: 400, headers: CORS_HEADERS },
    );
  }

  return NextResponse.json(
    { error: `Unknown method: ${method}` },
    { status: 400, headers: CORS_HEADERS },
  );
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: CORS_HEADERS,
  });
}