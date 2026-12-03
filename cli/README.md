<!-- cli/README.md -->
# Venumity UI CLI

<div align="center">
  <h3>⚡ Install Venumity UI components and primitives from your terminal</h3>

  [![npm version](https://img.shields.io/npm/v/venumityui.svg)](https://www.npmjs.com/package/venumityui)
  [![npm downloads](https://img.shields.io/npm/dm/venumityui.svg)](https://www.npmjs.com/package/venumityui)
  [![MIT License](https://img.shields.io/npm/l/venumityui.svg)](LICENSE)
</div>

`venumityui` is the command-line tool for [Venumity UI](https://ui.venumity.com). It fetches components and primitives from the registry, rewrites internal imports, installs required npm and `shadcn/ui` dependencies, and writes source files directly into your project (`components/venumity/` or `src/components/venumity/`).

---

## 📦 Usage

Run directly with your package manager:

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

### `add`

Install subcategories, specific component variants, or all items:

```bash
npx venumityui@latest add <name...>

```

* `-o, --overwrite` — Overwrite existing files
* `--all` — Install all available subcategories

```bash
npx venumityui@latest add ai-chat-panels
npx venumityui@latest add gemini-style-chat-shell button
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

* **Auto-detects project & package manager:** Detects `src/` vs root layout, checks lock files (`pnpm-lock.yaml`, `yarn.lock`, `bun.lock`/`bun.lockb`, `package-lock.json`), and scaffolds a Next.js app if run outside a project.
* **Rewrites imports & resolves dependencies:** Normalizes internal `@/components/venumity/...` and relative imports, queues internal primitive dependencies, and installs needed npm packages and `shadcn/ui` primitives.

---

## 📚 Links

* **Website**: [ui.venumity.com](https://ui.venumity.com)
* **CLI Docs**: [ui.venumity.com/cli](https://www.google.com/url?sa=E&source=gmail&q=https://ui.venumity.com/cli)
* **GitHub**: [github.com/thevinayakgore/ui.venumity](https://github.com/thevinayakgore/ui.venumity)
* **npm**: [npmjs.com/package/venumityui](https://www.npmjs.com/package/venumityui)

## 📄 License

MIT © [Vinayak Gore](https://github.com/thevinayakgore)
