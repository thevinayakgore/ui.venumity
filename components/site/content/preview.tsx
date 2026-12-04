// components/site/content/preview.tsx
"use client";
import { Button } from "@/components/ui/button";
import { toKebabCase } from "@/utils/slug-kebab";
import {
  useState,
  useEffect,
  useCallback,
  Component,
  type ReactNode,
  type ErrorInfo,
} from "react";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string | null;
}

class PreviewErrorBoundary extends Component<
  { children: ReactNode; onError?: (message: string) => void },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[ComponentPreview] render error:", error, info);
    this.props.onError?.(error.message);
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

interface ComponentPreviewProps {
  category: string;
  subcategory?: string | null;
  componentName: string;
  demoName?: string | null;
  source?: "primitives" | "components";
  initialComponent?: React.ComponentType | null;
}

type PreviewStatus = "loading" | "ready" | "missing";

const PREVIEW_MODULE_CACHE = new Map<string, React.ComponentType | null>();

function isRenderableComponent(value: unknown): boolean {
  if (typeof value === "function") {
    const name =
      (value as { name?: string; displayName?: string }).name ??
      (value as { displayName?: string }).displayName ??
      "";
    if (!name) return true;
    if (name.startsWith("use") || name.startsWith("_")) return false;
    return true;
  }
  if (value && typeof value === "object") {
    return Boolean((value as { $$typeof?: symbol }).$$typeof);
  }
  return false;
}

function pickPreviewExport(
  mod: Record<string, unknown>,
  targetName: string,
): React.ComponentType | null {
  const pascalName = targetName
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");

  const candidates: unknown[] = [
    mod.default,
    mod[pascalName],
    mod[toKebabCase(targetName)],
  ];

  for (const candidate of candidates) {
    if (isRenderableComponent(candidate)) {
      return candidate as React.ComponentType;
    }
  }
  return null;
}

export default function ComponentPreview({
  category,
  subcategory,
  componentName,
  demoName,
  source,
  initialComponent = null,
}: ComponentPreviewProps) {
  const [status, setStatus] = useState<PreviewStatus>(
    initialComponent ? "ready" : "loading",
  );
  const [Component, setComponent] = useState<React.ComponentType | null>(
    initialComponent,
  );
  const [refreshKey, setRefreshKey] = useState(0);

  const kebabCategory = toKebabCase(category);
  const kebabSubcategory = subcategory ? toKebabCase(subcategory) : "";
  const kebabComponentName = toKebabCase(componentName);
  const kebabDemoName = demoName ? toKebabCase(demoName) : "";
  const activeTarget =
    kebabDemoName && kebabDemoName !== "default"
      ? kebabDemoName
      : kebabComponentName;

  const cacheKey = `${source || "both"}|${kebabCategory}|${kebabSubcategory}|${kebabComponentName}|${kebabDemoName}`;

  const loadComponent = useCallback(
    async (isCancelled: () => boolean) => {
      if (refreshKey === 0 && initialComponent) {
        PREVIEW_MODULE_CACHE.set(cacheKey, initialComponent);
        setComponent(() => initialComponent);
        setStatus("ready");
        return;
      }

      if (PREVIEW_MODULE_CACHE.has(cacheKey)) {
        const cached = PREVIEW_MODULE_CACHE.get(cacheKey);
        if (isCancelled()) return;
        if (cached) {
          setComponent(() => cached);
          setStatus("ready");
        } else {
          setComponent(null);
          setStatus("missing");
        }
        return;
      }

      setStatus("loading");
      setComponent(null);

      let importedModule: Record<string, unknown> | null = null;

      const tryImport = async (filePath: string) => {
        try {
          return (await import(`@/components/venumity/${filePath}`)) as Record<
            string,
            unknown
          >;
        } catch {
          return null;
        }
      };

      if (kebabSubcategory) {
        if (!importedModule && kebabDemoName && kebabDemoName !== "default") {
          importedModule = await tryImport(
            `${kebabCategory}/${kebabSubcategory}/${kebabDemoName}.tsx`,
          );
        }
        if (!importedModule && kebabComponentName) {
          importedModule = await tryImport(
            `${kebabCategory}/${kebabSubcategory}/${kebabComponentName}.tsx`,
          );
        }
        if (!importedModule && kebabComponentName) {
          importedModule = await tryImport(
            `${kebabCategory}/${kebabSubcategory}/${kebabComponentName}/index.tsx`,
          );
        }
        if (!importedModule) {
          importedModule = await tryImport(
            `${kebabCategory}/${kebabSubcategory}/demo.tsx`,
          );
        }
        if (!importedModule) {
          importedModule = await tryImport(
            `${kebabCategory}/${kebabSubcategory}/index.tsx`,
          );
        }
      }

      if (!importedModule && kebabComponentName) {
        importedModule = await tryImport(`ui/${kebabComponentName}.tsx`);
      }

      if (isCancelled()) return;

      if (!importedModule) {
        PREVIEW_MODULE_CACHE.set(cacheKey, null);
        setStatus("missing");
        return;
      }

      const picked = pickPreviewExport(importedModule, activeTarget);
      if (!picked) {
        PREVIEW_MODULE_CACHE.set(cacheKey, null);
        setStatus("missing");
        return;
      }

      PREVIEW_MODULE_CACHE.set(cacheKey, picked);
      setComponent(() => picked);
      setStatus("ready");
    },
    [
      refreshKey,
      initialComponent,
      cacheKey,
      kebabCategory,
      kebabSubcategory,
      kebabComponentName,
      kebabDemoName,
      activeTarget,
    ],
  );

  useEffect(() => {
    let cancelled = false;
    const timeoutId = setTimeout(() => {
      if (!cancelled) {
        void loadComponent(() => cancelled);
      }
    }, 0);
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [loadComponent, refreshKey]);

  const handleRefresh = () => {
    PREVIEW_MODULE_CACHE.delete(cacheKey);
    setStatus("loading");
    setRefreshKey((p) => p + 1);
  };

  if (status === "loading") {
    return (
      <div className="flex min-h-full w-full items-center justify-center bg-background p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="size-10 animate-spin rounded-full border-3 border-primary border-t-transparent" />
          <span className="text-sm md:text-base text-foreground/50">
            Loading...
          </span>
        </div>
      </div>
    );
  }

  if (status === "missing" || !Component) {
    return <NoPreviewFallback onRetry={handleRefresh} />;
  }

  return (
    <PreviewErrorBoundary key={refreshKey} onError={() => setStatus("missing")}>
      <Component />
    </PreviewErrorBoundary>
  );
}

function NoPreviewFallback({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-full w-full items-center justify-center bg-background p-4">
      <div className="p-6 bg-foreground/5 border border-foreground/10 rounded-lg max-w-md text-center">
        <div className="font-medium mb-2">No preview available</div>
        <div className="text-sm md:text-base text-foreground/50">
          This component doesn&apos;t have a demo yet.
        </div>
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-4">
          Retry
        </Button>
      </div>
    </div>
  );
}