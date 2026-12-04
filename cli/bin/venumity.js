#!/usr/bin/env node
import fs from "fs";
import ora from "ora";
import path from "path";
import chalk from "chalk";
import inquirer from "inquirer";
import { Command } from "commander";
import { fileURLToPath } from "url";
import { execSync, spawn } from "child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pkg = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../package.json"), "utf8"),
);

// Production:
const API_BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://ui.venumity.com";

// Local test:
// const API_BASE_URL = "http://localhost:3000";

function getRegistryUrlTemplate() {
  const cleanBase = String(API_BASE_URL).replace(
    /\/+$/,
    "",
  );
  return `${cleanBase}/r/{name}.json`;
}

// ============================================================
// API — SOURCE FETCH
// ============================================================
async function fetchSource(entry, variantSlug) {
  if (variantSlug) {
    const params = new URLSearchParams({
      action: "cli-source",
      category: entry.categorySlug,
      subcategory: entry.subcategorySlug,
      item: variantSlug,
      registry: entry.registryType || "components",
    });
    const res = await fetch(`${API_BASE_URL}/api/components?${params}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const mainCode = data.code || data.entryCode || "";
    if (!mainCode) {
      throw new Error(`Empty source returned for variant "${variantSlug}"`);
    }
    return {
      mainCode,
      files: Array.isArray(data.files) ? data.files : [],
    };
  }

  const params = new URLSearchParams({
    action: "cli-list",
    category: entry.categorySlug,
    subcategory: entry.subcategorySlug,
    registry: entry.registryType || "components",
  });

  const res = await fetch(`${API_BASE_URL}/api/components?${params}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();

  if (!Array.isArray(data.components) || data.components.length === 0) {
    throw new Error("No components found in this subcategory");
  }

  const mainComp =
    data.components.find(
      (c) =>
        c.slug === entry.subcategorySlug ||
        c.name === entry.subcategorySlug ||
        c.name === "index" ||
        c.name === "main",
    ) || data.components[0];

  const mainCode = mainComp.code || mainComp.entryCode || "";
  if (!mainCode) {
    throw new Error("Main component code is empty");
  }

  return {
    mainCode,
    files:
      mainComp.isFolder && Array.isArray(mainComp.files) ? mainComp.files : [],
  };
}

// ============================================================
// PACKAGE MANAGER DETECTION
// ============================================================
let _yarnMajor = null;
function yarnMajor() {
  if (_yarnMajor !== null) return _yarnMajor;
  try {
    const v = execSync("yarn --version", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    _yarnMajor = parseInt(v.split(".")[0], 10) || 1;
  } catch {
    _yarnMajor = 1;
  }
  return _yarnMajor;
}

function detectPackageManager(cwd) {
  if (fs.existsSync(path.join(cwd, "pnpm-lock.yaml"))) return "pnpm";
  if (fs.existsSync(path.join(cwd, "yarn.lock"))) return "yarn";
  if (
    fs.existsSync(path.join(cwd, "bun.lockb")) ||
    fs.existsSync(path.join(cwd, "bun.lock"))
  )
    return "bun";
  if (fs.existsSync(path.join(cwd, "package-lock.json"))) return "npm";

  const ua = process.env.npm_config_user_agent || "";
  if (ua.startsWith("pnpm")) return "pnpm";
  if (ua.startsWith("yarn")) return "yarn";
  if (ua.startsWith("bun")) return "bun";
  if (ua.startsWith("npm")) return "npm";

  return "npm";
}

// ============================================================
// COMMAND BUILDERS
// ============================================================
function getInstallCmd(pm) {
  switch (pm) {
    case "pnpm":
      return "pnpm add";
    case "yarn":
      return "yarn add";
    case "bun":
      return "bun add";
    default:
      return "npm install";
  }
}

function getShadcnCmd(pm, args) {
  const a = args.join(" ");
  if (pm === "pnpm") return `pnpm dlx shadcn@latest ${a}`;
  if (pm === "bun") return `bunx shadcn@latest ${a}`;
  if (pm === "yarn") {
    return yarnMajor() >= 2
      ? `yarn dlx shadcn@latest ${a}`
      : `npx shadcn@latest ${a}`;
  }
  return `npx shadcn@latest ${a}`;
}

function getCreateNextAppCmd(pm, projectName, tsFlag) {
  const args = `${projectName} ${tsFlag} --tailwind --app --no-eslint --import-alias "@/*" --yes`;
  if (pm === "pnpm") return `pnpm dlx create-next-app@latest ${args}`;
  if (pm === "bun") return `bunx create-next-app@latest ${args}`;
  if (pm === "yarn") {
    return yarnMajor() >= 2
      ? `yarn dlx create-next-app@latest ${args}`
      : `npx create-next-app@latest ${args}`;
  }
  return `npx create-next-app@latest ${args}`;
}

function getRunCmd(pm, script) {
  if (pm === "pnpm") return `pnpm ${script}`;
  if (pm === "bun") return `bun run ${script}`;
  if (pm === "yarn") return `yarn ${script}`;
  return `npm run ${script}`;
}

function getVenumityCliCmd(pm) {
  if (pm === "pnpm") return "pnpm dlx venumityui@latest";
  if (pm === "bun") return "bunx venumityui@latest";
  if (pm === "yarn") {
    return yarnMajor() >= 2
      ? "yarn dlx venumityui@latest"
      : "npx venumityui@latest";
  }
  return "npx venumityui@latest";
}

// ============================================================
// STREAMED EXEC
// ============================================================
function runStreamed(cmd, cwd, label) {
  return new Promise((resolve, reject) => {
    if (label) console.log(chalk.dim(cmd));

    const child = spawn(cmd, {
      cwd,
      shell: true,
      stdio: "inherit",
      env: { ...process.env, CI: "true", FORCE_COLOR: "1" },
    });

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Command exited with code ${code}`));
    });
  });
}

// ============================================================
// UTILS
// ============================================================
function toKebabCase(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function toKebabSymbolName(name) {
  return String(name || "")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function extractImportedSymbol(importClause) {
  const cleaned = String(importClause || "")
    .replace(/^type\s+/, "")
    .trim();
  const namedMatch = cleaned.match(/\{([^}]+)\}/);
  if (namedMatch) {
    const first = namedMatch[1]
      .split(",")[0]
      .replace(/^type\s+/, "")
      .trim();
    return first ? first.split(/\s+as\s+/i)[0].trim() : null;
  }
  const firstDefault = cleaned.split(",")[0].trim();
  if (!firstDefault) return null;
  if (firstDefault.startsWith("*")) {
    const ns = firstDefault.match(/\*\s+as\s+(\w+)/i);
    return ns ? ns[1] : null;
  }
  return firstDefault;
}

// ============================================================
// API — REGISTRY FETCH
// ============================================================
async function fetchRegistry() {
  try {
    const [compRes, primRes] = await Promise.allSettled([
      fetch(`${API_BASE_URL}/api/registry/components`),
      fetch(`${API_BASE_URL}/api/registry/primitives`),
    ]);

    const combined = [];

    if (compRes.status === "fulfilled") {
      if (!compRes.value.ok) {
        throw new Error(`Components registry HTTP ${compRes.value.status}`);
      }
      const compData = await compRes.value.json();
      const compList = Array.isArray(compData.components)
        ? compData.components
        : [];
      for (const item of compList) {
        combined.push({
          ...item,
          type: item.type || "component",
        });
      }
    }

    if (primRes.status === "fulfilled") {
      if (primRes.value.ok) {
        const primData = await primRes.value.json();
        const primList = Array.isArray(primData.primitives)
          ? primData.primitives
          : Array.isArray(primData.components)
            ? primData.components
            : [];
        for (const item of primList) {
          combined.push({
            ...item,
            type: "primitive",
          });
        }
      } else if (primRes.value.status !== 404) {
        console.log(
          chalk.yellow(
            `Primitives registry returned HTTP ${primRes.value.status}`,
          ),
        );
      }
    }

    if (combined.length === 0 && compRes.status === "rejected") {
      throw new Error(compRes.reason?.message || "Failed to fetch registry");
    }

    const byKey = new Map();

    for (const entry of combined) {
      const isPrimitive = entry.type === "primitive";
      const registryType = isPrimitive ? "primitives" : "components";

      const categoryLabel = entry.category || (isPrimitive ? "Primitives" : "");
      const subcategoryLabel =
        entry.subcategory || entry.displayName || entry.name || "";

      const categorySlug = toKebabCase(categoryLabel);
      const subcategorySlug = toKebabCase(subcategoryLabel);
      if (!categorySlug || !subcategorySlug) continue;

      const key = `${registryType}:${categorySlug}:${subcategorySlug}`;

      if (!byKey.has(key)) {
        byKey.set(key, {
          name: subcategorySlug,
          displayName: subcategoryLabel,
          category: categoryLabel,
          categorySlug,
          subcategory: subcategoryLabel,
          subcategorySlug,
          type: isPrimitive ? "primitive" : "component",
          registryType,
          variants: [],
          variantNames: [],
        });
      }

      const bucket = byKey.get(key);
      const variantSlug = toKebabCase(entry.slug || entry.name || "");
      if (variantSlug && !bucket.variants.includes(variantSlug)) {
        bucket.variants.push(variantSlug);
      }
      if (
        entry.displayName &&
        !bucket.variantNames.includes(entry.displayName)
      ) {
        bucket.variantNames.push(entry.displayName);
      }
    }

    return Array.from(byKey.values());
  } catch (error) {
    console.log(chalk.yellow(`Could not fetch registry: ${error.message}`));
    return [];
  }
}

// ============================================================
// PROJECT HELPERS
// ============================================================
async function detectProject(cwd) {
  const packageJsonPath = path.join(cwd, "package.json");
  const hasPackageJson = fs.existsSync(packageJsonPath);

  if (!hasPackageJson) {
    const items = fs.readdirSync(cwd);
    for (const item of items) {
      const itemPath = path.join(cwd, item);
      if (fs.statSync(itemPath).isDirectory()) {
        const subPackageJson = path.join(itemPath, "package.json");
        if (fs.existsSync(subPackageJson)) {
          return {
            hasPackageJson: true,
            hasTypeScript: fs.existsSync(path.join(itemPath, "tsconfig.json")),
            hasSrc: fs.existsSync(path.join(itemPath, "src")),
            hasApp: fs.existsSync(path.join(itemPath, "app")),
            cwd: itemPath,
            isSubDirectory: true,
            projectName: item,
          };
        }
      }
    }
    return {
      hasPackageJson: false,
      hasTypeScript: false,
      hasSrc: false,
      hasApp: false,
      cwd,
    };
  }

  let packageJson = {};
  try {
    packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf8"));
  } catch {
    packageJson = { name: "unknown-project" };
  }

  const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };
  const hasTypeScript =
    fs.existsSync(path.join(cwd, "tsconfig.json")) || !!deps.typescript;
  const hasSrc = fs.existsSync(path.join(cwd, "src"));
  const hasApp = fs.existsSync(path.join(cwd, "app"));

  return { hasPackageJson: true, hasTypeScript, hasSrc, hasApp, cwd };
}

function ensureShadcnRegistryConfig(cwd) {
  const registryTemplate = getRegistryUrlTemplate();
  const componentsJsonPath = path.join(cwd, "components.json");

  let existing = {};
  let hadFile = false;
  if (fs.existsSync(componentsJsonPath)) {
    hadFile = true;
    try {
      existing = JSON.parse(fs.readFileSync(componentsJsonPath, "utf8"));
    } catch {
      existing = {};
    }
  }

  const currentRegistries =
    existing.registries && typeof existing.registries === "object"
      ? existing.registries
      : {};

  if (hadFile && currentRegistries["@venumityui"] === registryTemplate) {
    return { updated: false, configPath: componentsJsonPath, registryTemplate };
  }

  const componentsJson = {
    $schema: "https://ui.shadcn.com/schema.json",
    style: existing.style || "new-york",
    rsc: existing.rsc ?? true,
    tsx: existing.tsx ?? true,
    tailwind: existing.tailwind || {
      config: "",
      css: "app/globals.css",
      baseColor: "neutral",
      cssVariables: true,
      prefix: "",
    },
    iconLibrary: existing.iconLibrary || "lucide",
    ...(typeof existing.rtl === "boolean" ? { rtl: existing.rtl } : {}),
    aliases: existing.aliases || {
      components: "@/components",
      utils: "@/lib/utils",
      ui: "@/components/ui",
      lib: "@/lib",
      hooks: "@/hooks",
    },
    ...(existing.menuColor ? { menuColor: existing.menuColor } : {}),
    ...(existing.menuAccent ? { menuAccent: existing.menuAccent } : {}),
    ...existing,
    registries: {
      ...currentRegistries,
      "@venumityui": registryTemplate,
    },
  };

  fs.writeFileSync(
    componentsJsonPath,
    JSON.stringify(componentsJson, null, 2) + "\n",
    "utf8",
  );

  return { updated: true, configPath: componentsJsonPath, registryTemplate };
}

function setupProjectFiles(cwd) {
  const regInfo = ensureShadcnRegistryConfig(cwd);

  const hasSrc = fs.existsSync(path.join(cwd, "src"));
  const baseDir = hasSrc ? "src" : "";

  const libDir = path.join(cwd, baseDir, "lib");
  fs.mkdirSync(libDir, { recursive: true });

  const utilsPath = path.join(libDir, "utils.ts");
  if (!fs.existsSync(utilsPath)) {
    fs.writeFileSync(
      utilsPath,
      `import { type ClassValue, clsx } from "clsx";\nimport { twMerge } from "tailwind-merge";\n\nexport function cn(...inputs: ClassValue[]) {\n  return twMerge(clsx(inputs));\n}\n`,
    );
  }

  const uiDir = path.join(cwd, baseDir, "components", "ui");
  fs.mkdirSync(uiDir, { recursive: true });

  return { baseDir, uiDir, ...regInfo };
}

const CORE_DEPS = [
  "class-variance-authority",
  "clsx",
  "tailwind-merge",
  "lucide-react",
  "@radix-ui/react-slot",
  "@radix-ui/react-accordion",
  "@radix-ui/react-alert-dialog",
  "@radix-ui/react-avatar",
  "@radix-ui/react-checkbox",
  "@radix-ui/react-collapsible",
  "@radix-ui/react-context-menu",
  "@radix-ui/react-dialog",
  "@radix-ui/react-dropdown-menu",
  "@radix-ui/react-hover-card",
  "@radix-ui/react-label",
  "@radix-ui/react-menubar",
  "@radix-ui/react-navigation-menu",
  "@radix-ui/react-popover",
  "@radix-ui/react-progress",
  "@radix-ui/react-radio-group",
  "@radix-ui/react-scroll-area",
  "@radix-ui/react-select",
  "@radix-ui/react-separator",
  "@radix-ui/react-slider",
  "@radix-ui/react-switch",
  "@radix-ui/react-tabs",
  "@radix-ui/react-toggle",
  "@radix-ui/react-toggle-group",
  "@radix-ui/react-tooltip",
];

// ============================================================
// CREATE NEXT.JS PROJECT
// ============================================================
async function createNextJsProjectInCurrentDir(cwd, installMotion) {
  const pm = detectPackageManager(cwd);
  console.log(chalk.dim(`Creating Next.js project (${pm})...`));

  const files = fs.readdirSync(cwd);
  const hasFiles = files.some(
    (f) =>
      !f.startsWith(".") &&
      ![
        "package-lock.json",
        "pnpm-lock.yaml",
        "yarn.lock",
        "bun.lockb",
        "bun.lock",
        "node_modules",
      ].includes(f),
  );

  if (hasFiles) {
    const { proceed } = await inquirer.prompt([
      {
        type: "confirm",
        name: "proceed",
        message: "Current directory is not empty. Continue anyway?",
        default: false,
      },
    ]);
    if (!proceed) {
      process.exit(0);
    }
  }

  await runStreamed(getCreateNextAppCmd(pm, ".", "--typescript"), cwd);
  await runStreamed(`${getInstallCmd(pm)} ${CORE_DEPS.join(" ")}`, cwd);

  if (installMotion) {
    await runStreamed(`${getInstallCmd(pm)} motion`, cwd);
  }

  setupProjectFiles(cwd);
  console.log(chalk.green("Project ready."));
  return cwd;
}

async function createNextJsProject(projectName, cwd, installMotion) {
  const pm = detectPackageManager(cwd);
  console.log(
    chalk.dim(`Creating Next.js project "${projectName}" (${pm})...`),
  );

  await runStreamed(getCreateNextAppCmd(pm, projectName, "--typescript"), cwd);

  const projectPath = path.join(cwd, projectName);
  await runStreamed(`${getInstallCmd(pm)} ${CORE_DEPS.join(" ")}`, projectPath);

  if (installMotion) {
    await runStreamed(`${getInstallCmd(pm)} motion`, projectPath);
  }

  setupProjectFiles(projectPath);
  console.log(chalk.green(`Project "${projectName}" ready.`));
  return projectPath;
}

// ============================================================
// DEPENDENCY DETECTION
// ============================================================
const SHADCN_BASE_MAP = {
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

const KNOWN_NPM_PACKAGES = {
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

function detectShadcnDependencies(code) {
  const deps = [];
  const importRegex =
    /import\s+.*?\s+from\s+['"]@\/components\/ui\/([^"']+)['"]/g;
  let match;
  while ((match = importRegex.exec(code)) !== null) {
    const comp = match[1]
      .replace(/\.tsx$/, "")
      .replace(/\.jsx$/, "")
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

function detectNpmDependencies(code) {
  const deps = [];
  const importRegex = /import\s+.*?\s+from\s+['"]([^'"]+)['"]/g;
  let match;
  while ((match = importRegex.exec(code)) !== null) {
    const importPath = match[1];
    if (
      !importPath.startsWith(".") &&
      !importPath.startsWith("@/") &&
      !importPath.startsWith("/")
    ) {
      let packageName = importPath.split("/")[0];
      if (importPath.startsWith("@") && importPath.includes("/")) {
        packageName = importPath.split("/")[0] + "/" + importPath.split("/")[1];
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
        if (!deps.includes(mappedName)) deps.push(mappedName);
      }
    }
  }
  return deps;
}

async function installNpmDependencies(deps, cwd, pm) {
  if (!deps || deps.length === 0) return [];
  try {
    await runStreamed(`${getInstallCmd(pm)} ${deps.join(" ")}`, cwd);
    return [];
  } catch {
    console.log(
      chalk.yellow(`Try manually: ${getInstallCmd(pm)} ${deps.join(" ")}`),
    );
    return deps;
  }
}

async function installShadcnComponents(deps, cwd, pm) {
  if (!deps || deps.length === 0) return [];
  const failed = [];
  const hasSrc = fs.existsSync(path.join(cwd, "src"));
  const baseDir = hasSrc ? "src" : "";
  const uiDir = path.join(cwd, baseDir, "components", "ui");
  fs.mkdirSync(uiDir, { recursive: true });

  for (const dep of deps) {
    const depPath = path.join(uiDir, `${dep}.tsx`);
    if (fs.existsSync(depPath)) continue;
    try {
      await runStreamed(getShadcnCmd(pm, ["add", dep, "--yes"]), cwd);
    } catch {
      failed.push(dep);
    }
  }
  return failed;
}

function showSuccessMessage(installed, projectDir, pm) {
  const runCmd = getRunCmd(pm, "dev");
  const cliCmd = getVenumityCliCmd(pm);
  const filesList = installed
    .map((i) => `components/venumity/${i.slug}.tsx`)
    .join(", ");
  console.log(
    chalk.green(
      `Installed ${installed.length} file${installed.length === 1 ? "" : "s"} in ${projectDir}: ${filesList}`,
    ),
  );
  console.log(
    chalk.dim(
      `Add more: ${cliCmd} add <slug> • Run "${runCmd}" to start your app.`,
    ),
  );
}

function resolveInput(input, registry) {
  const raw = String(input || "").toLowerCase();
  const preferredType = raw.startsWith("primitive-")
    ? "primitives"
    : raw.startsWith("component-")
      ? "components"
      : null;
  const search = toKebabCase(raw.replace(/^(primitive-|component-)/, ""));

  const pool = preferredType
    ? registry.filter((c) => c.registryType === preferredType)
    : registry;

  let match = pool.find((c) => c.name === search);
  if (match)
    return { entry: match, matchedBy: "subcategory-slug", variantSlug: null };

  match = pool.find((c) => toKebabCase(c.displayName) === search);
  if (match)
    return { entry: match, matchedBy: "subcategory-name", variantSlug: null };

  match = pool.find((c) => c.variants.includes(search));
  if (match)
    return { entry: match, matchedBy: "variant-slug", variantSlug: search };

  match = pool.find((c) =>
    c.variantNames.some((n) => toKebabCase(n) === search),
  );
  if (match) {
    const vName = match.variantNames.find((n) => toKebabCase(n) === search);
    return {
      entry: match,
      matchedBy: "variant-name",
      variantSlug: toKebabCase(vName),
    };
  }

  match = pool.find(
    (c) =>
      c.name.includes(search) || toKebabCase(c.displayName).includes(search),
  );
  if (match) return { entry: match, matchedBy: "fuzzy", variantSlug: null };

  match = pool.find((c) => c.variants.some((v) => v.includes(search)));
  if (match) {
    const vSlug = match.variants.find((v) => v.includes(search));
    return { entry: match, matchedBy: "fuzzy-variant", variantSlug: vSlug };
  }

  return { entry: null, matchedBy: null, variantSlug: null };
}

function rewriteAndExtractDeps(code, currentSlug, registry = []) {
  const internalDeps = new Set();
  const knownSlugs = new Set(
    registry.flatMap((item) =>
      [item.name, item.subcategorySlug, ...(item.variants || [])].filter(
        Boolean,
      ),
    ),
  );

  let out = code.replace(
    /import\s+([\s\S]*?)\s+from\s+["']@\/components\/venumity\/?([^"']*)["']/g,
    (_full, importClause, rawSubpath) => {
      const cleanPath = (rawSubpath || "")
        .replace(/^(?:primitives|components)\/?/, "")
        .replace(/\/index(\.tsx?)?$/, "")
        .replace(/\.tsx?$/, "");

      const parts = cleanPath.split("/").filter(Boolean);
      const lastPart = parts[parts.length - 1] || "";
      const symbol = extractImportedSymbol(importClause);

      let targetSlug = lastPart || currentSlug;

      if (symbol && /^[A-Z]/.test(symbol)) {
        const symbolSlug = toKebabSymbolName(symbol);
        const isMismatch =
          lastPart &&
          lastPart !== symbolSlug &&
          !lastPart.endsWith(`-${symbolSlug}`);

        if (
          symbolSlug &&
          (!lastPart ||
            (isMismatch &&
              (knownSlugs.size === 0 || knownSlugs.has(symbolSlug))))
        ) {
          targetSlug = symbolSlug;
        }
      }

      if (targetSlug && targetSlug !== "index" && targetSlug !== currentSlug) {
        internalDeps.add(targetSlug);
      }

      return `import ${importClause} from "@/components/venumity/${targetSlug}"`;
    },
  );

  out = out.replace(
    /import\s+([\s\S]*?)\s+from\s+["'](\.\.?\/[^"']*)["']/g,
    (_full, importClause, relPath) => {
      const cleanedRel = relPath
        .replace(/\/index(\.tsx?)?$/, "")
        .replace(/\.tsx?$/, "");
      const parts = cleanedRel
        .split("/")
        .filter((p) => p && p !== "." && p !== "..");
      const targetSlug = parts[parts.length - 1] || currentSlug;

      if (targetSlug && targetSlug !== "index" && targetSlug !== currentSlug) {
        internalDeps.add(targetSlug);
      }

      return `import ${importClause} from "@/components/venumity/${targetSlug}"`;
    },
  );

  return { code: out, internalDeps: Array.from(internalDeps) };
}

// ============================================================
// COMMAND: INIT
// ============================================================
async function initRegistryAction() {
  const cwd = process.cwd();
  const projectInfo = await detectProject(cwd);
  const targetDir = projectInfo.hasPackageJson ? projectInfo.cwd : cwd;
  const info = setupProjectFiles(targetDir);
  console.log(
    chalk.green(
      `Configured @venumityui (${info.registryTemplate}) in ${info.configPath}`,
    ),
  );
}

// ============================================================
// COMMAND: ADD
// ============================================================
async function addComponentAction(inputs, options) {
  const cwd = process.cwd();
  const preInfo = await detectProject(cwd);
  const preTarget = preInfo.hasPackageJson ? preInfo.cwd : cwd;
  setupProjectFiles(preTarget);

  const registry = await fetchRegistry();
  if (!registry.length) {
    console.log(chalk.red(`No subcategories found (${API_BASE_URL})`));
    return;
  }

  let requested = inputs || [];
  if (options.all) {
    requested = registry.map((c) => c.name);
  }

  if (requested.length === 0) {
    const pm = detectPackageManager(process.cwd());
    console.log(chalk.yellow(`Usage: ${getVenumityCliCmd(pm)} add <name>`));
    return;
  }

  const resolved = [];
  const unresolved = [];

  for (const input of requested) {
    const r = resolveInput(input, registry);
    if (!r.entry) {
      unresolved.push(input);
      continue;
    }

    if (r.variantSlug && r.entry.registryType === "primitives") {
      resolved.push({
        entry: r.entry,
        matchedBy: r.matchedBy,
        originalInput: input,
        variantSlug: null,
      });
    } else {
      resolved.push({
        entry: r.entry,
        matchedBy: r.matchedBy,
        originalInput: input,
        variantSlug: r.variantSlug,
      });
    }
  }

  if (unresolved.length > 0) {
    console.log(chalk.yellow(`Not found: ${unresolved.join(", ")}`));
  }

  if (resolved.length === 0) {
    console.log(chalk.red("Nothing to install."));
    return;
  }

  const unique = new Map();
  for (const r of resolved) {
    const targetSlug = r.variantSlug || r.entry.subcategorySlug;
    const key = `${r.entry.registryType}:${r.entry.categorySlug}:${targetSlug}`;
    if (!unique.has(key)) unique.set(key, r);
  }
  const toInstall = Array.from(unique.values());

  let projectInfo = await detectProject(cwd);
  let projectPath = cwd;

  if (projectInfo.hasPackageJson) {
    projectPath = projectInfo.cwd;
    setupProjectFiles(projectPath);
  } else {
    const items = fs.readdirSync(cwd);
    let foundProject = false;
    for (const item of items) {
      const itemPath = path.join(cwd, item);
      if (fs.statSync(itemPath).isDirectory()) {
        const subPackageJson = path.join(itemPath, "package.json");
        if (fs.existsSync(subPackageJson)) {
          projectPath = itemPath;
          foundProject = true;
          setupProjectFiles(projectPath);
          break;
        }
      }
    }

    if (!foundProject) {
      const answers = await inquirer.prompt([
        {
          type: "input",
          name: "projectName",
          message: "Where would you like to create the project?",
          default: "my-app",
        },
        {
          type: "confirm",
          name: "installMotion",
          message: "Install motion for animations?",
          default: true,
        },
      ]);

      if (answers.projectName === ".") {
        projectPath = cwd;
        await createNextJsProjectInCurrentDir(cwd, answers.installMotion);
      } else {
        projectPath = await createNextJsProject(
          answers.projectName,
          cwd,
          answers.installMotion,
        );
      }

      process.chdir(projectPath);
      projectInfo = await detectProject(projectPath);
    }
  }

  setupProjectFiles(projectPath);

  const pm = detectPackageManager(projectPath);
  const hasSrc = fs.existsSync(path.join(projectPath, "src"));
  const baseDir = hasSrc ? "src" : "";
  const venumityDir = path.join(projectPath, baseDir, "components", "venumity");
  fs.mkdirSync(venumityDir, { recursive: true });

  const installedSummaries = [];
  const allShadcnDeps = new Set();
  const allNpmDeps = new Set();

  const installedSlugs = new Set();
  const installQueue = [...toInstall];

  while (installQueue.length > 0) {
    const { entry, variantSlug } = installQueue.shift();
    const targetSlug = variantSlug || entry.subcategorySlug;

    if (installedSlugs.has(targetSlug)) continue;
    installedSlugs.add(targetSlug);

    const targetFile = path.join(venumityDir, `${targetSlug}.tsx`);
    const spinner = ora(`Installing ${targetSlug}...`).start();

    if (fs.existsSync(targetFile) && !options.overwrite) {
      spinner.warn(
        chalk.yellow(
          `${targetSlug}.tsx already exists (use --overwrite to replace).`,
        ),
      );
      continue;
    }

    try {
      const { mainCode, files } = await fetchSource(entry, variantSlug);

      const { code: rewrittenCode, internalDeps } = rewriteAndExtractDeps(
        mainCode,
        targetSlug,
        registry,
      );

      fs.writeFileSync(targetFile, rewrittenCode, "utf8");

      const combinedSourceTexts = [rewrittenCode];

      for (const file of files) {
        const safeRel = String(file.path || "")
          .replace(/^\/+/, "")
          .replace(/\.\./g, "");
        if (!safeRel) continue;
        const filePath = path.join(venumityDir, safeRel);
        fs.mkdirSync(path.dirname(filePath), { recursive: true });

        const { code: rewrittenFileCode } = rewriteAndExtractDeps(
          file.content || "",
          targetSlug,
          registry,
        );
        fs.writeFileSync(filePath, rewrittenFileCode, "utf8");
        combinedSourceTexts.push(rewrittenFileCode);
      }

      for (const dep of internalDeps) {
        if (!installedSlugs.has(dep)) {
          const depEntry = registry.find(
            (c) =>
              c.name === dep ||
              c.subcategorySlug === dep ||
              toKebabCase(c.displayName) === dep,
          );
          if (depEntry) {
            installQueue.push({ entry: depEntry, variantSlug: null });
          }
        }
      }

      for (const srcText of combinedSourceTexts) {
        const shadcnDeps = detectShadcnDependencies(srcText);
        const npmDeps = detectNpmDependencies(srcText);
        shadcnDeps.forEach((d) => allShadcnDeps.add(d));
        npmDeps.forEach((d) => allNpmDeps.add(d));
      }

      spinner.succeed(`${targetSlug}.tsx`);
      installedSummaries.push({
        slug: targetSlug,
        registryType: entry.registryType,
        isVariant: !!variantSlug,
      });
    } catch (err) {
      spinner.fail(`Failed ${targetSlug}: ${err.message}`);
    }
  }

  if (allNpmDeps.size > 0) {
    await installNpmDependencies(Array.from(allNpmDeps), projectPath, pm);
  }
  if (allShadcnDeps.size > 0) {
    await installShadcnComponents(Array.from(allShadcnDeps), projectPath, pm);
  }

  if (installedSummaries.length > 0) {
    showSuccessMessage(installedSummaries, projectPath, pm);
  } else {
    console.log(chalk.red("Nothing installed."));
  }
}

// ============================================================
// COMMAND: LIST
// ============================================================
async function listComponentsAction(options) {
  const pm = detectPackageManager(process.cwd());
  const runner = getVenumityCliCmd(pm);
  let registry = await fetchRegistry();
  if (!registry.length) {
    console.log(chalk.yellow(`No subcategories found (${API_BASE_URL})`));
    return;
  }

  if (options && options.type) {
    const t = options.type === "primitive" ? "primitives" : "components";
    registry = registry.filter((c) => c.registryType === t);
  }

  if (options && options.category) {
    const catSlug = toKebabCase(options.category);
    registry = registry.filter((c) => c.categorySlug === catSlug);
  }

  for (const item of registry.sort((a, b) =>
    a.subcategory.localeCompare(b.subcategory),
  )) {
    console.log(
      `${item.displayName} (${item.registryType}) -> ${runner} add ${item.name}`,
    );
  }
}

// ============================================================
// COMMAND: SEARCH
// ============================================================
async function searchComponentsAction(query) {
  const pm = detectPackageManager(process.cwd());
  const runner = getVenumityCliCmd(pm);
  const registry = await fetchRegistry();
  const q = query.toLowerCase();

  const results = registry.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      toKebabCase(c.displayName).includes(q) ||
      c.variants.some((v) => v.includes(q)) ||
      c.variantNames.some((n) => toKebabCase(n).includes(q)) ||
      c.category.toLowerCase().includes(q),
  );

  for (const entry of results) {
    console.log(
      `${entry.displayName} [${entry.category}] -> ${runner} add ${entry.name}`,
    );
  }
}

// ============================================================
// COMMAND: INFO
// ============================================================
async function infoComponentAction(input) {
  const pm = detectPackageManager(process.cwd());
  const runner = getVenumityCliCmd(pm);
  const registry = await fetchRegistry();
  const { entry, variantSlug } = resolveInput(input, registry);

  if (!entry) {
    console.log(chalk.red(`"${input}" not found.`));
    return;
  }

  console.log(`Name: ${entry.displayName}`);
  console.log(`Registry: ${entry.registryType}`);
  console.log(`Category: ${entry.category}`);
  console.log(`Slug: ${entry.name}`);
  if (variantSlug) {
    console.log(`Variant: ${variantSlug}`);
  }
  console.log(`Install: ${runner} add ${variantSlug || entry.name}`);
}

// ============================================================
// COMMAND: CATEGORIES
// ============================================================
async function categoriesAction() {
  const registry = await fetchRegistry();
  const byTypeAndCategory = new Map();

  for (const entry of registry) {
    const key = `${entry.registryType}:${entry.category}`;
    byTypeAndCategory.set(key, (byTypeAndCategory.get(key) || 0) + 1);
  }

  for (const [key, count] of Array.from(byTypeAndCategory.entries()).sort()) {
    const [type, category] = key.split(":");
    console.log(`${category} (${type}): ${count}`);
  }
}

// ============================================================
// COMMAND: SUBCATEGORY
// ============================================================
async function subcategoryAction(category) {
  const pm = detectPackageManager(process.cwd());
  const runner = getVenumityCliCmd(pm);
  const registry = await fetchRegistry();
  const catSlug = toKebabCase(category);
  const items = registry.filter((c) => c.categorySlug === catSlug);

  for (const item of items.sort((a, b) =>
    a.subcategory.localeCompare(b.subcategory),
  )) {
    console.log(`${item.displayName} -> ${runner} add ${item.name}`);
  }
}

// ============================================================
// MAIN
// ============================================================
async function main() {
  const program = new Command();

  program
    .name("venumityui")
    .description("Venumity UI CLI")
    .version(pkg, "-v, --version", "Show version")
    .usage("<command> [options]")
    .helpOption("-h, --help", "Show help");

  program
    .command("init")
    .description("Add @venumityui registry to components.json")
    .action(initRegistryAction);

  program
    .command("add [names...]")
    .description("Add subcategories or single component variants")
    .option("-o, --overwrite", "Overwrite existing files")
    .option("--all", "Install all available subcategories")
    .action(addComponentAction);

  program
    .command("list")
    .description("List all available subcategories")
    .option("-c, --category <category>", "Filter by category")
    .option("-t, --type <type>", "Filter by type: primitive | component")
    .action(listComponentsAction);

  program
    .command("search <query>")
    .description("Search for subcategories or variants")
    .action(searchComponentsAction);

  program
    .command("info <name>")
    .description("Show detailed information about a subcategory or variant")
    .action(infoComponentAction);

  program
    .command("categories")
    .description("List all available categories")
    .action(categoriesAction);

  program
    .command("subcategory <category>")
    .description("List subcategories for a given category")
    .action(subcategoryAction);

  program.on("--help", () => {
    const pm = detectPackageManager(process.cwd());
    const runner = getVenumityCliCmd(pm);
    console.log("\nExamples:");
    console.log(`  ${runner} init`);
    console.log(`  ${runner} add gemini-style-chat-shell`);
    console.log(`  ${runner} list`);
    console.log(`  ${runner} search accordion\n`);
  });

  program.parse(process.argv);

  if (!process.argv.slice(2).length) {
    program.help();
  }
}

main().catch((error) => {
  console.error(chalk.red(error.message));
  process.exit(1);
});