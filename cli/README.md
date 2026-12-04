<!-- cli/README.md -->

# Venumity UI

### Install Venumity UI components and primitives from your terminal

[![npm version](https://img.shields.io/npm/v/venumityui.svg)](https://www.npmjs.com/package/venumityui)
[![npm downloads](https://img.shields.io/npm/dm/venumityui.svg)](https://www.npmjs.com/package/venumityui)
[![MIT License](https://img.shields.io/npm/l/venumityui.svg)](LICENSE)

```bash
npx venumityui@latest init
```

The `venumityui` is a command-line tool for [Venumity UI](https://ui.venumity.com). It works alongside the `@venumityui` registry in `shadcn` to fetch components and primitives, rewrite internal imports, install required npm and `shadcn/ui` dependencies, and write source files directly into your project (`components/venumity/` or `src/components/venumity/`).

---

## 📦 Usage

Configure the `@venumityui` registry in `components.json` (preserving your existing `components.json` settings) or add components directly:

```bash
# npm
npx venumityui@latest init
npx shadcn@latest add @venumityui/<component-slug>

# pnpm
pnpm dlx venumityui@latest init
pnpm dlx shadcn@latest add @venumityui/<component-slug>

# yarn
yarn dlx venumityui@latest init
yarn dlx shadcn@latest add @venumityui/<component-slug>

# bun
bunx venumityui@latest init
bunx shadcn@latest add @venumityui/<component-slug
```

Or run `venumityui` commands directly with your package manager:

```bash
# npm
npx venumityui@latest <command>

# pnpm
pnpm dlx venumityui@latest <command>

# yarn
yarn dlx venumityui@latest <command>

# bun
bunx venumityui@latest <command>
```

Or install globally:

```bash
npm install -g venumityui
venumityui <command>
```

---

## 🚀 Commands

### `init`

Add or update `"@venumityui"` (`https://ui.venumity.com/r/{name}.json`) inside `components.json` while keeping your existing style, alias, and theme keys intact:

```bash
npx venumityui@latest init
```

### `add`

Install subcategories, specific component variants, or all items via `shadcn` (`@venumityui`) or the `venumityui` CLI:

```bash
npx shadcn@latest add @venumityui/<name>
npx venumityui@latest add <name...>
```

- `-o, --overwrite` — Overwrite existing files (with `venumityui add`, or `--overwrite` with `shadcn add`)
- `--all` — Install all available subcategories

```bash
npx shadcn@latest add @venumityui/gemini-style-chat-shell
npx shadcn@latest add @venumityui/ai-chat-panels @venumityui/button
npx venumityui@latest add button -o
```

### `list`

List available subcategories, optionally filtered by category or type:

```bash
npx venumityui@latest list
npx venumityui@latest list --category ai-features
npx venumityui@latest list --type primitive
```

### `search`

Search subcategories and variants by keyword:

```bash
npx venumityui@latest search chat
```

### `info`

Inspect a subcategory or variant, its category, registry type, and available variants:

```bash
npx venumityui@latest info ai-chat-panels
```

### `categories` & `subcategory`

Browse categories and inspect subcategories inside a category:

```bash
npx venumityui@latest categories
npx venumityui@latest subcategory ai-features
```

---

## 🔧 How It Works

- **Configures `@venumityui` registry safely:** Adds `https://ui.venumity.com/r/{name}.json` under `registries` in `components.json` without overwriting existing project options (`style`, `aliases`, `tailwind`, `iconLibrary`, `rtl`, `menuColor`, `menuAccent`).
- **Scoped item resolution via `/r/[name].json`:** Resolves only the requested component/primitive entry and its directly imported local files instead of bundling unrelated sibling components.
- **Auto-detects project & package manager:** Detects `src/` vs root layout, checks lock files (`pnpm-lock.yaml`, `yarn.lock`, `bun.lock`/`bun.lockb`, `package-lock.json`), and scaffolds a Next.js app if run outside a project.
- **Rewrites imports & resolves dependencies:** Normalizes internal `@/components/venumity/...` and relative imports, queues internal primitive dependencies, and installs needed npm packages and `shadcn/ui` primitives.

---

## 📚 Links

- **Website**: [ui.venumity.com](https://ui.venumity.com)
- **CLI Docs**: [ui.venumity.com/cli](https://ui.venumity.com/cli)
- **GitHub**: [github.com/thevinayakgore/ui.venumity](https://github.com/thevinayakgore/ui.venumity)
- **npm**: [npmjs.com/package/venumityui](https://www.npmjs.com/package/venumityui)

## 📄 License

MIT © [The Vinayak Gore](https://github.com/thevinayakgore)

---

<br/>

<div align="center">

Made with ❤️ by <a href="https://github.com/thevinayakgore">The Vinayak Gore</a>
<br />
<sub>Built for the open-source community</sub>

🪴 [GitHub](https://github.com/thevinayakgore) 🐥 [Twitter](https://twitter.com/thevinayakgore) 📸 [Instagram](https://instagram.com/thevinayakgore) ☘️ [LinkedIn](https://linkedin.com/in/thevinayakgore) 🎬 [YouTube](https://youtube.com/@TheVinayakGore)
<br />
<sub>Venumity UI ⚡ Ship amazing interfaces faster.</sub>

</div>
