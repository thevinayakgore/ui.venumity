<div align="center">

<img src="./vui.webp" width="250" alt="Venumity UI Logo" />

# Contributing to Venumity UI ⚡

**Thanks for wanting to contribute! You're helping build something real.**

[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/thevinayakgore/ui.venumity/blob/main/CONTRIBUTING.md)
[![Good First Issues](https://img.shields.io/github/issues/thevinayakgore/ui.venumity/good%20first%20issue?color=green&label=Good%20First%20Issues)](https://github.com/thevinayakgore/ui.venumity/issues?q=is%3Aopen+is%3Aissue+label%3A%22good+first+issue%22)
[![GitHub Discussions](https://img.shields.io/github/discussions/thevinayakgore/ui.venumity?color=blue&label=Discussions)](https://github.com/thevinayakgore/ui.venumity/discussions)

</div>

---

## 📌 Before You Start — Read This

1. **Check open issues first** — someone might already be working on what you want to build. Comment on the issue to claim it.
2. **For new components or primitives** — open an issue or discussion before coding so we can align on scope and category.
3. **For bug fixes and doc improvements** — feel free to open a PR directly.
4. **First time contributing to open source?** Look for issues labeled [`good first issue`](https://github.com/thevinayakgore/ui.venumity/issues?q=label%3A%22good+first+issue%22) — they are small, well-scoped, and beginner-friendly.

---

## 🧱 What You Can Contribute

| Type | What it means | Difficulty |
|------|--------------|------------|
| ✨ New component / primitive | Add a new UI component or primitive variant | Easy – Hard |
| 🐛 Bug fix | Fix a broken component, primitive, or styling issue | Easy |
| 📚 Documentation | Add or improve MDX docs, usage snippets, and props tables | Easy |
| ♿ Accessibility | Improve ARIA attributes, keyboard navigation, and reduced motion | Medium |
| 🎨 Design improvement | Refine layout, spacing, dark mode, or responsive behavior | Medium |
| 🧩 New Block | Build a full ready-to-use section or interactive panel | Medium – Hard |

---

## 🚀 Full Setup Guide (First Time)

### Step 1 — Fork and clone

Click **Fork** on the top right of the GitHub repo page, then:

```bash
git clone [https://github.com/YOUR_USERNAME/ui.venumity.git](https://github.com/YOUR_USERNAME/ui.venumity.git)
cd ui.venumity

```

### Step 2 — Install dependencies

```bash
npm install
# or
pnpm install

```

### Step 3 — Add the upstream remote

Keep your fork in sync with the main repository:

```bash
git remote add upstream [https://github.com/thevinayakgore/ui.venumity.git](https://github.com/thevinayakgore/ui.venumity.git)
git remote -v

```

### Step 4 — Sync before starting work

Always pull the latest changes before creating a new branch:

```bash
git pull upstream main

```

### Step 5 — Create your branch

```bash
git checkout -b feat/spotlight-card
# or for a bug fix:
git checkout -b fix/button-hover-state

```

### Step 6 — Start the dev server

```bash
npm run dev
# Open http://localhost:3000

```

---

## ✨ Adding a New Component or Primitive (Step by Step)

### Step 1 — Create the source file(s)

Component and primitive files live under `components/venumity/`:

```text
components/
└── venumity/
    └── [category]/
        └── [subcategory]/
            ├── [item-slug].tsx
            └── demo.tsx

```

Example:

```text
components/venumity/ai-features/ai-chat-panels/gemini-style-chat-shell.tsx

```

### Step 2 — Write clean, typed React code

```tsx
"use client";

import { cn } from "@/lib/utils";

export interface SpotlightCardProps {
  children?: React.ReactNode;
  className?: string;
}

export default function SpotlightCard({
  children,
  className,
}: SpotlightCardProps) {
  return (
    <div className={cn("relative overflow-hidden rounded-xl border", className)}>
      {children}
    </div>
  );
}

```

**Component rules:**

* ✅ Use TypeScript with clear interfaces/types
* ✅ Use Tailwind CSS utility classes for styling
* ✅ Support both light and dark themes
* ✅ Design mobile-first and verify across desktop breakpoints
* ✅ Include `"use client"` when using hooks or browser/DOM APIs
* ✅ Export clearly so both previews and CLI installs work seamlessly

### Step 3 — Register in the registry

Add your subcategory/item entry to `registry/components.ts` or `registry/primitives.ts` following the existing pattern.

### Step 4 — Create or update the MDX documentation

Create or update the matching `.mdx` file under `content/components/[category]/[subcategory].mdx` or `content/primitives/[category]/[subcategory].mdx`:

```mdx
---
title: Your Subcategory Name
description: Clear summary of what this collection provides.
tags: [tag-one, tag-two]
keywords: [keyword one, keyword two]
---

#Overview

#Installations

# Usage

```tsx
import SpotlightCard from "@/components/venumity/cards/spotlight-cards/spotlight-card";

export default function Example() {
  return <SpotlightCard />;
}


#Examples

# Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `className` | `string` | — | Additional Tailwind CSS classes. |

#MoreComponents
```

### Step 5 — Add a thumbnail preview

Save a preview image as `.webp`:

```text
public/thumbnails/[slug].webp
```

### Step 6 — Quality checklist before submitting

- [ ] Component or primitive renders cleanly in light and dark mode
- [ ] Responsive across mobile and desktop viewports
- [ ] No TypeScript errors (`npx tsc --noEmit`)
- [ ] No console errors or warnings
- [ ] Registered in `registry/` and documented in `content/`
- [ ] Thumbnail added under `public/thumbnails/` in `.webp` format

---

## 📬 Submitting Your Pull Request

### Commit and push your changes

```bash
git add .
git commit -m "feat: add spotlight card component"
git push origin feat/spotlight-card

```

### Commit message format

```text
feat: add spotlight card component
fix: resolve button hover state on mobile
docs: add MDX usage and props for ai chat panels
style: refine spacing and responsive layout
refactor: simplify animation logic
a11y: improve keyboard navigation and focus states

```

### Open the PR on GitHub

1. Go to your fork on GitHub
2. Click **"Compare & pull request"**
3. Describe what changed, include screenshots/previews, and link any related issue
4. Click **"Create Pull Request"**

---

## 🐛 Reporting a Bug

1. Search existing issues first to avoid duplicates
2. [Open a new issue](https://github.com/thevinayakgore/ui.venumity/issues/new) with:
* A clear title (e.g., `Bug: Dialog preview clips on mobile`)
* Steps to reproduce
* Expected vs. actual behavior
* Screenshots or screen recordings if helpful
* Browser, OS, and Node/Next.js versions



---

## 💡 Requesting a New Component or Feature

1. [Open a Discussion](https://github.com/thevinayakgore/ui.venumity/discussions)
2. Describe the component or primitive, its use case, and any visual references
3. Wait for feedback before starting large additions

---

## 🎨 Code Style Reference

| Item | Convention | Example |
| --- | --- | --- |
| Component | `PascalCase` | `SpotlightCard` |
| File / slug | `kebab-case` | `spotlight-card.tsx` |
| Variable / function | `camelCase` | `handleMouseMove` |
| Constant | `UPPER_SNAKE_CASE` | `DEFAULT_DURATION` |
| Styling | Tailwind CSS classes | `bg-background text-foreground` |

---

## 🆘 Need Help ?

| Channel | Use it for |
| --- | --- |
| [GitHub Discussions](https://github.com/thevinayakgore/ui.venumity/discussions) | Questions, ideas, general chat |
| [GitHub Issues](https://github.com/thevinayakgore/ui.venumity/issues) | Bug reports and tracked tasks |
| PR comments | Questions about a specific pull request |
| Email: `thevinayakgore@gmail.com` | Direct inquiries |

---

**Thanks for contributing to Venumity UI ⚡**

Every PR, issue, and suggestion makes this library better for everyone.

**[Back to README →](https://www.google.com/search?q=./README.md)**