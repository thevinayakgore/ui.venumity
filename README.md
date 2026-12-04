<div align="center">

<img src="./vui.webp" width="320" alt="Venumity UI Logo" />

## 🐳 Amazing React, Next.js Components & Primitives. Copy. Paste. Ship. 🐳

[![GitHub stars](https://img.shields.io/github/stars/thevinayakgore/ui.venumity?style=flat&color=orange&label=Stars)](https://github.com/thevinayakgore/ui.venumity/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/thevinayakgore/ui.venumity?style=flat&color=blue&label=Forks)](https://github.com/thevinayakgore/ui.venumity/network)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/thevinayakgore/ui.venumity/blob/main/CONTRIBUTING.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://ui.venumity.com/legal/license)
[![Last Commit](https://img.shields.io/github/last-commit/thevinayakgore/ui.venumity?color=green&label=Last%20Commit)](https://github.com/thevinayakgore/ui.venumity/commits)
[![CLI Version](https://img.shields.io/npm/v/venumityui.svg?color=orange&label=CLI)](https://www.npmjs.com/package/venumityui)
[![CLI Downloads](https://img.shields.io/npm/dm/venumityui.svg?color=blue&label=Downloads)](https://www.npmjs.com/package/venumityui)
</div>

<br/>

![Venumity UI demo](./public/banner.webp)

<br/>

> ⭐ **If Venumity UI saves you time, please star this repo** — it helps more developers discover it and motivates us to keep building. Takes 2 seconds and means a lot !

<br/>

## ⚡ Install via CLI

Add primitives, components, or variants directly into your project (`components/venumity/` or `src/components/venumity/`) via the `@venumityui` registry in `shadcn` or the `venumityui` CLI.

### Setup `components.json`

Configure `@venumityui` in your `components.json` (preserving any existing `components.json` settings) using `venumityui init`:

```bash
npx venumityui@latest init
```

Or add the registry entry directly to `components.json`:

```json
{
  "registries": {
    "@venumityui": "[https://ui.venumity.com/r/](https://ui.venumity.com/r/){name}.json"
  }
}
```

### Works with npm, pnpm, yarn, and bun

```bash
# npm
npx shadcn@latest add @venumityui/<name>

# pnpm
pnpm dlx shadcn@latest add @venumityui/<name>

# yarn
yarn dlx shadcn@latest add @venumityui/<name>

# bun
bunx shadcn@latest add @venumityui/<name>
```

### Examples

```bash
# Add a primitive subcategory
npx shadcn@latest add @venumityui/button

# Add a component subcategory or variant
npx shadcn@latest add @venumityui/ai-chat-panels
npx shadcn@latest add @venumityui/gemini-style-chat-shell

# Add multiple items or overwrite existing files
npx shadcn@latest add @venumityui/button @venumityui/ai-chat-panels --overwrite

# Discover & inspect via Venumity CLI
npx venumityui@latest init
npx venumityui@latest list
npx venumityui@latest search chat
npx venumityui@latest info ai-chat-panels
```

### CLI Commands

| Command | Description |
| --- | --- |
| `<pm> venumityui@latest init` | Add `@venumityui` to `components.json` while keeping existing settings |
| `<pm> shadcn@latest add @venumityui/<name>` | Add subcategories or specific component variants via `shadcn` |
| `<pm> venumityui@latest list` | List subcategories (`--category`, `--type`) |
| `<pm> venumityui@latest search <query>` | Search subcategories and variants |
| `<pm> venumityui@latest info <name>` | Inspect subcategory or variant details |
| `<pm> venumityui@latest categories` | List available categories |
| `<pm> venumityui@latest subcategory <category>` | List subcategories in a category |

> **`<pm>`** can be `npx`, `pnpm dlx`, `yarn dlx`, or `bunx`.

### CLI Features

- ✅ **Auto-dependency installation** — Detects and installs required npm & `shadcn/ui` dependencies
- ✅ **Import rewriting & auto-resolution** — Normalizes `@/components/venumity/...` and relative imports
- ✅ **Package-manager aware** — Detects `npm`, `pnpm`, `yarn`, or `bun` automatically
- ✅ **Single & multi-file support** — Handles standalone `.tsx` files and folder-based components
- ✅ **Next.js + TypeScript** — Built for modern React and Next.js codebases

---

## 🤖 For AI Agents & LLMs

Venumity UI publishes machine-readable indexes and agent guides so AI coding tools and assistants can discover, install, and cite components accurately.

| File / Endpoint     | URL                                                                                                                                                          |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `llms.txt`          | [ui.venumity.com/llms.txt](https://ui.venumity.com/llms.txt)                                                                                                 |
| `llms-full.txt`     | [ui.venumity.com/llms-full.txt](https://ui.venumity.com/llms-full.txt)                                                                                       |
| `AGENTS.md`         | [github.com/thevinayakgore/ui.venumity/blob/main/AGENTS.md](https://github.com/thevinayakgore/ui.venumity/blob/main/AGENTS.md)                               |
| `CLAUDE.md`         | [github.com/thevinayakgore/ui.venumity/blob/main/CLAUDE.md](https://github.com/thevinayakgore/ui.venumity/blob/main/CLAUDE.md)                               |
| `mcp.json`          | [github.com/thevinayakgore/ui.venumity/blob/main/mcp.json](https://www.google.com/search?q=https://github.com/thevinayakgore/ui.venumity/blob/main/mcp.json) |
| Components Registry | [ui.venumity.com/api/registry/components](https://ui.venumity.com/api/registry/components)                                                                   |
| Primitives Registry | [ui.venumity.com/api/registry/primitives](https://www.google.com/search?q=https://ui.venumity.com/api/registry/primitives)                                   |
| Thumbnails JSON     | [ui.venumity.com/api/thumbnails](https://ui.venumity.com/api/thumbnails)                                                                                     |

**Citation format :**

```text
AI Chat Panels — Venumity UI
[https://ui.venumity.com/components/ai-features/ai-chat-panels](https://ui.venumity.com/components/ai-features/ai-chat-panels)
Install: npx shadcn@latest add @venumityui/ai-chat-panel
```

---

## 🛠️ Components We Want — Pick One and Build It !

| Status | Component                                     | Difficulty | Issue                                                         |
| ------ | --------------------------------------------- | ---------- | ------------------------------------------------------------- |
| ⬜     | Spotlight Card (mouse-tracking glow on hover) | Easy       | [#open](https://github.com/thevinayakgore/ui.venumity/issues) |
| ⬜     | Aurora Background (animated gradient blobs)   | Medium     | [#open](https://github.com/thevinayakgore/ui.venumity/issues) |
| ⬜     | Typewriter / Text Reveal Effect               | Easy       | [#open](https://github.com/thevinayakgore/ui.venumity/issues) |
| ⬜     | Glowing Border Card                           | Easy       | [#open](https://github.com/thevinayakgore/ui.venumity/issues) |
| ⬜     | Infinite Marquee (logo / text scroll row)     | Easy       | [#open](https://github.com/thevinayakgore/ui.venumity/issues) |
| ⬜     | Floating Blur Navbar                          | Medium     | [#open](https://github.com/thevinayakgore/ui.venumity/issues) |
| ⬜     | Animated Counter (count-up on scroll)         | Easy       | [#open](https://github.com/thevinayakgore/ui.venumity/issues) |
| ⬜     | Command Palette (Cmd+K popup)                 | Hard       | [#open](https://github.com/thevinayakgore/ui.venumity/issues) |
| ⬜     | Timeline Component                            | Easy       | [#open](https://github.com/thevinayakgore/ui.venumity/issues) |
| ⬜     | Step Indicator / Stepper                      | Medium     | [#open](https://github.com/thevinayakgore/ui.venumity/issues) |
| ⬜     | Floating Dock (macOS-style icon dock)         | Medium     | [#open](https://github.com/thevinayakgore/ui.venumity/issues) |
| ⬜     | Hero Section Block                            | Medium     | [#open](https://github.com/thevinayakgore/ui.venumity/issues) |
| ⬜     | Pricing Section Block                         | Medium     | [#open](https://github.com/thevinayakgore/ui.venumity/issues) |
| ⬜     | Stats Section with Animated Numbers           | Easy       | [#open](https://github.com/thevinayakgore/ui.venumity/issues) |

> 💡 Don't see what you want to build ? [Open a Discussion](https://github.com/thevinayakgore/ui.venumity/discussions) and suggest a new component!

---

## ⚡ Why Venumity UI ?

Building modern web apps shouldn't be complicated. Venumity UI gives you **clean, copy-paste-ready React primitives and UI components** with minimal setup and full TypeScript support—ideal for SaaS apps, dashboards, landing pages, and portfolios.

---

## 🔑 Key Features

### 🚀 Developer First

- TypeScript-first with clean, readable source code
- Works with Next.js, React, and Vite
- **CLI support** — install primitives, components, and variants with one command

### 🎨 Design That Scales

- Built with Tailwind CSS
- Responsive layouts with dark mode support
- Accessible interactions and motion primitives

### 📦 Easy Integration

- Copy-paste or install via CLI into `components/venumity/`
- **Auto-dependency installation** — npm & `shadcn/ui`
- MDX-backed documentation with live previews, usage examples, and props tables

### 🤖 AI-Ready

- Public `llms.txt`, `llms-full.txt`, `AGENTS.md`, `CLAUDE.md`, and `mcp.json`
- Registry & thumbnails JSON endpoints
- Canonical URLs for every component and primitive page

---

## 🚀 Getting Started

### Option 1 : Using CLI (Recommended)

```bash
npx shadcn@latest add @venumityui/butto
```

### Option 2 : Manual Copy-Paste

Browse the documentation, copy the source code, and place it in your project:

```tsx
import { Button } from "@/components/venumity/actions/button";

export default function MyPage() {
  return <Button>Get Started</Button>;

```

👉 **[Browse all components →](https://ui.venumity.com/components)** · **[Browse all primitives →](https://ui.venumity.com/primitives)**

---

## 🛠️ Tech Stack

| Tool                   | Purpose                  |
| ---------------------- | ------------------------ |
| Next.js                | App Router framework     |
| Tailwind CSS           | Styling & utilities      |
| TypeScript             | Type safety              |
| Motion / Framer Motion | Animations & transitions |
| Lucide React           | Icons                    |
| shadcn/ui              | Base UI primitives       |

---

## 🤝 How to Contribute

### Step 1 — Fork and clone

```bash
git clone [https://github.com/YOUR_USERNAME/ui.venumity.git](https://github.com/YOUR_USERNAME/ui.venumity.git)
cd ui.venumity
npm install
npm run de
```

### Step 2 — Create your source file

```text
components/venumity/[category]/[subcategory]/[item-slug].ts
```

### Step 3 — Register & add MDX content

- Add the entry in `registry/components.ts` or `registry/primitives.ts`.
- Create or update the matching MDX doc under `content/components/[category]/[subcategory].mdx` or `content/primitives/[category]/[subcategory].mdx` (including `#Overview`, `#Installations`, `# Usage`, `#Examples`, `# Props`, and `#MoreComponents`).

### Step 4 — Add a thumbnail preview

Save a preview image to :

```text
public/thumbnails/[slug].web
```

### Step 5 — Verify & submit your PR

```bash
npm run dev
git checkout -b feat/your-component
git add .
git commit -m "feat: add your component"
git push origin feat/your-componen
```

> 📖 See the full [Contributing Guide](https://github.com/thevinayakgore/ui.venumity/blob/main/CONTRIBUTING.md).

### Contribution Areas

| Area              | What to do                                                       |
| ----------------- | ---------------------------------------------------------------- |
| 🐛 Bug fixes      | Fix broken components, styles, or CLI behavior                   |
| ✨ New components | Build from the wishlist table above                              |
| 📚 Documentation  | Add MDX guides, usage examples, and props tables                 |
| 🎨 Design updates | Improve visual polish and responsiveness                         |
| ♿ Accessibility  | Improve ARIA attributes, keyboard navigation, and reduced motion |

---

## 📚 Resources

Explore guides, patterns, and developer resources on the **[Resources page](https://ui.venumity.com/resources)**.

---

## 🌟 Who is it for ?

**Startups** — ship polished UIs faster with reusable primitives and components.

**Agencies** — keep design and code consistent across client projects.

**Developers** — own clean, readable TypeScript code without opaque wrappers.

---

## 📄 License

Released under the **MIT License** — free to use commercially, modify, and distribute.

See [LICENSE](https://ui.venumity.com/legal/license) for full details.

---

## 🤝 Contributors

Thanks to everyone who has helped build Venumity UI !

<!-- CONTRIBUTORS:START -->
<p align="left">
  <a href="https://github.com/thevinayakgore" title="@thevinayakgore"><img src="https://github.com/thevinayakgore.png?size=64" width="48" height="48" alt="@thevinayakgore" /></a>
</p>
<!-- CONTRIBUTORS:END -->

Want your avatar here ? [Pick a component from the wishlist above](#️-components-we-want--pick-one-and-build-it) and submit a PR !

---

## 📞 Get Help or Report Issues

| Channel         | Link                                                                            |
| --------------- | ------------------------------------------------------------------------------- |
| ⭐ GitHub Repo  | [ui.venumity](https://github.com/thevinayakgore/ui.venumity)                    |
| 💬 Discussions  | [GitHub Discussions](https://github.com/thevinayakgore/ui.venumity/discussions) |
| 🐛 Bug Reports  | [GitHub Issues](https://github.com/thevinayakgore/ui.venumity/issues)           |
| 🌐 Contact Page | [www.venumity.com/#contact](https://www.venumity.com/#contact)                  |
| 📧 Email        | thevinayakgore@gmail.com                                                        |

---

<br/>

<div align="center">

**Built with ❤️ by [Vinayak Gore](https://thevinayakgore.vercel.app)**

🪴 [GitHub](https://github.com/thevinayakgore) 🐥 [Twitter](https://twitter.com/thevinayakgore) 📸 [Instagram](https://instagram.com/thevinayakgore) ☘️ [LinkedIn](https://linkedin.com/in/thevinayakgore) 🎬 [YouTube](https://youtube.com/@TheVinayakGore)

Venumity UI ⚡ Ship amazing interfaces faster.

</div>
