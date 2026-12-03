Thanks for wanting to contribute to **Venumity UI**. This guide explains how the library is organized and how to add new **components** and **documentation** so everything stays consistent, searchable, and installable via the CLI.

## 🏗 How the library is organized

Venumity UI connects **three layers**:

```text
┌─────────────────────────────────────────────────────────────┐
│  Registry         (registry/components.ts)                  │
│     ↓                                                       │
│  Component code   (components/venumity/<category>/          │
│                    <subcategory>/...)                       │
│     ↓                                                       │
│  Docs & Site      (content/components/<category>/           │
│                    <subcategory>.mdx +                      │
│                    app/components/[...slug]/...)            │
└─────────────────────────────────────────────────────────────┘
```

* **Registry** — single source of truth for categories, subcategories, items, tags, and `kind` (`"multi"` vs variant-based).
* **Component code** — actual `.tsx` / `.ts` / `.css` source files inside `components/venumity/`.
* **Docs & Site** — MDX content files in `content/components/` plus the Next.js routes and live preview/source/installation UI.

A subcategory is rendered on the site when its items have source files in `components/venumity/<category>/<subcategory>/` and are registered in `registry/components.ts`.

---

## 📁 Folder structure

Components live directly under `components/venumity/<category>/<subcategory>/`:

```text
components/venumity/
└── <category>/
    └── <subcategory>/
        ├── demo.tsx                  # optional subcategory preview
        ├── <item>.tsx                # single-file component or variant
        ├── <item>-<variant>.tsx      # prefix-matched variant files
        └── <multi-file-item>/        # folder-based multi-file component
            ├── index.tsx             # primary entry file
            ├── ...subcomponents.tsx
            └── ...helpers.t
```

### Examples

**Variant / single-file items in a subcategory (`ai-features/ai-chat-panels`)**

```text
components/venumity/ai-features/ai-chat-panels/
├── cursor-style-ai-prompt-panel.tsx
└── gemini-style-chat-shell.tsx
```

**Folder-based multi-file item alongside a flat item (`dashboards/financial`)**

```text
components/venumity/dashboards/financial/
├── personal-finance-dashboard/
│   ├── index.tsx
│   ├── budget-progress.tsx
│   ├── dashboard-layout.tsx
│   ├── income-expense-chart.tsx
│   ├── monthly-spending-chart.tsx
│   ├── personal-footer.tsx
│   ├── personal-header.tsx
│   ├── personal-sidebar.tsx
│   ├── recent-transactions.tsx
│   ├── savings-goals.tsx
│   └── stats-cards.tsx
└── analytics-dashboard.tsx
```

---

## 🗂 Registry & MDX docs

### 1. Registry (`registry/components.ts`)

Subcategories are defined in `registry/components.ts` with their `name`, `slug`, `description`, `tags`, optional `kind: "multi"`, `items`, and optional `moreExamples`.

**Variant-based subcategory example:**

```ts
{
  name: "AI Chat Panels",
  description: "Intelligent AI chat panel components for React, Next.js, and Tailwind CSS.",
  tags: ["ai", "chat", "assistant", "conversation", "messaging", "prompt-panel"],
  items: [
    { itemName: "Gemini Style Chat Shell" },
    { itemName: "Cursor Style AI Prompt Panel" },
  ],
}
```

**Multi-file subcategory example:**

```ts
{
  name: "Financial",
  kind: "multi",
  description: "Financial dashboard components for React, Next.js, and Tailwind CSS.",
  tags: ["dashboard", "finance", "analytics", "personal-finance", "charts", "metrics"],
  items: [
    { itemName: "Personal Finance Dashboard" },
    { itemName: "Analytics Dashboard" },
  ],
}
```

### 2. Documentation (`content/components/<category>/<subcategory>.mdx`)

Each subcategory can have a matching `.mdx` file with frontmatter and section markers such as `#Examples`, `#Installations`, `#Usage`, `#Props`, and `#MoreComponents`:

```mdx
---
title: Financial
description: Financial dashboard components for React, Next.js, and Tailwind CSS.
tags: [dashboard, finance, analytics, personal-finance, charts, metrics]
---

#Examples

#Installations
```

- When a subcategory folder does **not** contain a direct `demo.tsx` or `index.tsx`, the top-level `Examples` section heading is automatically hidden so each item stands cleanly on its own.
- When an item is multi-file (a dedicated `<item>/` folder with multiple files or multiple `<item>-*.tsx` files), its `<Installation />` panel displays all files so users can browse and copy each file.

---

## ✨ Adding a new component

### Step 1: Create the source files

For a **single-file / variant** item under `components/venumity/<category>/<subcategory>/`:

```bash
mkdir -p components/venumity/<category>/<subcategory>
touch components/venumity/<category>/<subcategory>/<item-slug>.tsx
```

For a **multi-file (folder-based)** item:

```bash
mkdir -p components/venumity/<category>/<subcategory>/<item-slug>
touch components/venumity/<category>/<subcategory>/<item-slug>/index.tsx
```

### Step 2: Register the subcategory

Add the category/subcategory/item entry in `registry/components.ts`.

### Step 3: Add MDX docs (optional)

Create `content/components/<category>/<subcategory>.mdx` with frontmatter and section markers (`#Examples`, `#Installations`, `#Usage`, `#Props`, `#MoreComponents`).

### Step 4: Verify locally

```bash
npm run dev
# Open http://localhost:3000/components/<category>/<subcategory>
```

---

## 🖥 CLI usage

Install components via `venumityui`:

```bash
npx venumityui@latest add <component-slug>
npx venumityui@latest list
npx venumityui@latest search <query>
```

---

## ✅ Checklist before opening a PR

- [ ] Component files are placed under `components/venumity/<category>/<subcategory>/`.
- [ ] Multi-file folder components include an entry file (`index.tsx` or `<item-slug>.tsx`).
- [ ] Subcategory and items are registered in `registry/components.ts` (with `kind: "multi"` where applicable).
- [ ] MDX metadata and section markers in `content/components/<category>/<subcategory>.mdx` are valid.
- [ ] `npm run build` passes with no TypeScript or lint errors.
- [ ] `/components/<category>/<subcategory>` renders previews, source code, and multi-file installations as expected.

---

## 💬 Need help ?

- **GitHub Issues** — [Report a bug or request a feature](https://github.com/thevinayakgore/ui.venumity/issues)
- **GitHub Discussions** — [Ask questions or share ideas](https://github.com/thevinayakgore/ui.venumity/discussions)
- **Email** — [thevinayakgore@gmail.com](https://www.google.com/search?q=mailto%3Athevinayakgore%40gmail.com)