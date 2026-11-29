"use client";
import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "../../actions/button";
import { Badge } from "../../data-display/badge";
import {
  Drawer,
  DrawerInset,
  DrawerClose,
  DrawerTitle,
  DrawerHeader,
  DrawerFooter,
  DrawerTrigger,
  DrawerContent,
  DrawerSection,
  DrawerScrollBody,
  DrawerActionGroup,
  DrawerDescription,
} from "./index";

type CatalogItem = {
  id: string;
  name: string;
  version: string;
  bundleKb: number;
  primitives: number;
  status: "Stable" | "Beta" | "Experimental";
  category: "Overlay" | "Navigation" | "Data Display" | "Form" | "Feedback";
};

const CATALOG_ITEMS: CatalogItem[] = [
  {
    id: "01",
    name: "Drawer",
    category: "Overlay",
    version: "2.4.0",
    primitives: 16,
    bundleKb: 6.4,
    status: "Stable",
  },
  {
    id: "02",
    name: "Modal Dialog",
    category: "Overlay",
    version: "2.3.1",
    primitives: 12,
    bundleKb: 5.1,
    status: "Stable",
  },
  {
    id: "03",
    name: "Command Palette",
    category: "Navigation",
    version: "2.2.0",
    primitives: 14,
    bundleKb: 7.8,
    status: "Stable",
  },
  {
    id: "04",
    name: "Popover Card",
    category: "Overlay",
    version: "2.1.4",
    primitives: 8,
    bundleKb: 4.2,
    status: "Stable",
  },
  {
    id: "05",
    name: "Tooltip Rich",
    category: "Feedback",
    version: "2.0.9",
    primitives: 5,
    bundleKb: 2.6,
    status: "Stable",
  },
  {
    id: "06",
    name: "Toast Stack",
    category: "Feedback",
    version: "2.4.0",
    primitives: 9,
    bundleKb: 5.8,
    status: "Stable",
  },
  {
    id: "07",
    name: "Alert Banner",
    category: "Feedback",
    version: "2.0.2",
    primitives: 6,
    bundleKb: 3.1,
    status: "Stable",
  },
  {
    id: "08",
    name: "Data Grid",
    category: "Data Display",
    version: "2.5.0-beta.1",
    primitives: 19,
    bundleKb: 11.2,
    status: "Beta",
  },
  {
    id: "09",
    name: "Metric Card",
    category: "Data Display",
    version: "2.3.0",
    primitives: 7,
    bundleKb: 3.9,
    status: "Stable",
  },
  {
    id: "10",
    name: "Activity Timeline",
    category: "Data Display",
    version: "2.1.0",
    primitives: 8,
    bundleKb: 4.5,
    status: "Stable",
  },
  {
    id: "11",
    name: "Sidebar Rail",
    category: "Navigation",
    version: "2.4.0",
    primitives: 15,
    bundleKb: 6.9,
    status: "Stable",
  },
  {
    id: "12",
    name: "Breadcrumb Trail",
    category: "Navigation",
    version: "2.0.1",
    primitives: 5,
    bundleKb: 2.3,
    status: "Stable",
  },
  {
    id: "13",
    name: "Pagination Bar",
    category: "Navigation",
    version: "2.2.2",
    primitives: 7,
    bundleKb: 3.4,
    status: "Stable",
  },
  {
    id: "14",
    name: "Tabs Segmented",
    category: "Navigation",
    version: "2.3.4",
    primitives: 6,
    bundleKb: 3.7,
    status: "Stable",
  },
  {
    id: "15",
    name: "Multi-Select Combobox",
    category: "Form",
    version: "2.4.1",
    primitives: 13,
    bundleKb: 7.1,
    status: "Stable",
  },
  {
    id: "16",
    name: "Date Range Picker",
    category: "Form",
    version: "2.3.0-beta.2",
    primitives: 17,
    bundleKb: 9.4,
    status: "Beta",
  },
  {
    id: "17",
    name: "Tag Input Field",
    category: "Form",
    version: "2.1.2",
    primitives: 8,
    bundleKb: 4.0,
    status: "Stable",
  },
  {
    id: "18",
    name: "File Dropzone",
    category: "Form",
    version: "2.2.1",
    primitives: 10,
    bundleKb: 5.3,
    status: "Stable",
  },
  {
    id: "19",
    name: "Switch Matrix",
    category: "Form",
    version: "2.0.5",
    primitives: 6,
    bundleKb: 2.9,
    status: "Stable",
  },
  {
    id: "20",
    name: "Slider Range",
    category: "Form",
    version: "2.1.6",
    primitives: 7,
    bundleKb: 3.5,
    status: "Stable",
  },
  {
    id: "21",
    name: "Avatar Group",
    category: "Data Display",
    version: "2.0.3",
    primitives: 5,
    bundleKb: 2.4,
    status: "Stable",
  },
  {
    id: "22",
    name: "Status Badge",
    category: "Data Display",
    version: "2.0.0",
    primitives: 4,
    bundleKb: 1.8,
    status: "Stable",
  },
  {
    id: "23",
    name: "Empty State Panel",
    category: "Feedback",
    version: "2.1.1",
    primitives: 6,
    bundleKb: 2.8,
    status: "Stable",
  },
  {
    id: "24",
    name: "Context Menu",
    category: "Overlay",
    version: "2.3.2",
    primitives: 11,
    bundleKb: 5.6,
    status: "Stable",
  },
  {
    id: "25",
    name: "Sheet Nested",
    category: "Overlay",
    version: "2.5.0-exp.1",
    primitives: 14,
    bundleKb: 7.4,
    status: "Experimental",
  },
  {
    id: "26",
    name: "Approval Stepper",
    category: "Navigation",
    version: "2.2.4",
    primitives: 9,
    bundleKb: 4.3,
    status: "Stable",
  },
  {
    id: "27",
    name: "JSON Inspector",
    category: "Data Display",
    version: "2.4.0-beta.1",
    primitives: 12,
    bundleKb: 6.7,
    status: "Beta",
  },
  {
    id: "28",
    name: "Webhook Tester",
    category: "Form",
    version: "2.4.0",
    primitives: 11,
    bundleKb: 6.1,
    status: "Stable",
  },
];

const CATEGORIES = [
  "All",
  "Overlay",
  "Navigation",
  "Data Display",
  "Form",
  "Feedback",
] as const;

export default function FullscreenDrawerDemo() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const filtered = useMemo(() => {
    return CATALOG_ITEMS.filter((item) => {
      const matchesCat = category === "All" || item.category === category;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [category, query]);

  function copyImport() {
    navigator.clipboard?.writeText(
      `import { Drawer, DrawerContent, DrawerTrigger } from "./index";`,
    );
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <Drawer side="fullscreen">
      <DrawerTrigger asChild>
        <Button shimmer size="lg">
          Open Drawer
        </Button>
      </DrawerTrigger>

      <DrawerContent
        title="Fullscreen Workspace Inspector"
        description={`Showing ${filtered.length} of ${CATALOG_ITEMS.length} registry components.`}
      >
        <DrawerHeader className="pb-2">
          <DrawerTitle className="sr-only">
            Fullscreen Workspace Inspector
          </DrawerTitle>
          <DrawerDescription className="sr-only">
            Searchable 28-row component registry inside fullscreen drawer
          </DrawerDescription>
        </DrawerHeader>

        <DrawerScrollBody className="space-y-4 border-y px-1 py-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DrawerSection label="Module Import" blurIndex={0}>
              <DrawerInset className="font-mono text-xs text-foreground">
                import &#123; Drawer, DrawerContent, DrawerTrigger &#125; from
                &quot;./index&quot;;
              </DrawerInset>
            </DrawerSection>
            <DrawerSection label="Frame Dimensions" blurIndex={1}>
              <DrawerInset className="font-mono text-xs text-foreground">
                w-[85%] · h-[85dvh] · backdrop-blur-sm
              </DrawerInset>
            </DrawerSection>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between w-full">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <Button
                  key={cat}
                  size="sm"
                  onClick={() => setCategory(cat)}
                  className={`rounded-md border font-mono text-xs transition-colors ${
                    category === cat
                      ? "border-foreground bg-foreground text-background"
                      : "bg-muted/35 text-muted-foreground"
                  }`}
                >
                  {cat}
                </Button>
              ))}
            </div>

            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 28 components..."
              className="h-9 w-full rounded-lg border bg-muted/40 px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-64"
            />
          </div>

          <div className="overflow-x-auto rounded-xl border bg-muted/20">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b bg-muted/50 font-mono text-[11px] text-muted-foreground">
                  <th className="px-3 py-2.5 font-medium">#</th>
                  <th className="px-3 py-2.5 font-medium">Component</th>
                  <th className="px-3 py-2.5 font-medium">Category</th>
                  <th className="px-3 py-2.5 font-medium">Version</th>
                  <th className="px-3 py-2.5 font-medium">Primitives</th>
                  <th className="px-3 py-2.5 font-medium">Bundle</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b last:border-b-0 hover:bg-muted/35"
                  >
                    <td className="px-3 py-2 font-mono text-[11px] text-muted-foreground">
                      {item.id}
                    </td>
                    <td className="px-3 py-2 font-medium text-foreground">
                      {item.name}
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {item.category}
                    </td>
                    <td className="px-3 py-2 font-mono text-[11px] text-muted-foreground">
                      v{item.version}
                    </td>
                    <td className="px-3 py-2 font-mono text-[11px] text-foreground">
                      {item.primitives}
                    </td>
                    <td className="px-3 py-2 font-mono text-[11px] text-muted-foreground">
                      {item.bundleKb} kB
                    </td>
                    <td className="px-3 py-2">
                      <Badge variant="outline">{item.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DrawerScrollBody>

        <DrawerFooter>
          <DrawerActionGroup className="w-full sm:w-auto">
            <Button type="button" variant="outline" onClick={copyImport}>
              {copied ? (
                <>
                  <Check className="mr-1.5 size-3.5" />
                  Copied Import
                </>
              ) : (
                <>
                  <Copy className="mr-1.5 size-3.5" />
                  Copy Import
                </>
              )}
            </Button>
            <DrawerClose asChild>
              <Button shimmer type="button">
                Done
              </Button>
            </DrawerClose>
          </DrawerActionGroup>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
