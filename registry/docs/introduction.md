# Welcome to Venu<span style="color:oklch(70.09% 0.20117 44.755)">mity</span> UI 🎉

**Venu<span style="color:oklch(70.09% 0.20117 44.755)">mity</span> UI** is a collection of **UI components** and **learning resources** built with React, Next.js, TypeScript, and Tailwind CSS. Whether you're prototyping an idea, shipping a side project, or building a production app, our components and guides help you move faster with clean, customizable interfaces.

---

### What's Included

- **Reusable UI Components** – Single-file, variant-based, and multi-file folder components
- **Curated Resources** – Guides, cheat sheets, tutorials, and developer tools
- **TypeScript Ready** – Full type safety out of the box
- **Responsive by Default** – Built for desktop, tablet, and mobile layouts
- **CLI Support** – Install components quickly via `venumityui`

---

## Technology Stack

- **React & Next.js** – Modern component architecture and App Router support
- **TypeScript** – Full static typing across components and docs
- **Tailwind CSS** – Utility-first styling
- **Framer Motion** – Smooth motion and interactions
- **Lucide React** – Clean, consistent icons

---

## Repository & Component Structure

Components live under `components/venumity/<category>/<subcategory>/` and pair with registry metadata in `registry/components.ts` and MDX documentation in `content/components/<category>/<subcategory>.mdx`:

```text
components/venumity/
└── <category>/
    └── <subcategory>/
        ├── demo.tsx                  # optional subcategory preview
        ├── <item>.tsx                # single-file component or variant
        ├── <item>-<variant>.tsx      # variant files
        └── <multi-file-item>/        # folder-based multi-file component
            ├── index.tsx             # primary entry file
            ├── ...subcomponents.tsx
            └── ...helpers.ts

```

---

## Design Principles

- **Code-First & Practical** – Real-world layouts and components ready to adapt
- **Modular Structure** – Clean separation between single-file variants and multi-file blocks
- **Consistent Metadata** – Registry entries and MDX frontmatter drive titles, descriptions, tags, and SEO
- **Clear Documentation** – Previews, source code, and multi-file installation views in one place

---

## Customisation Levels

- **Level 1** – Adjust props, content, and variants
- **Level 2** – Customize Tailwind classes and theme tokens
- **Level 3** – Extend or refactor component logic for your app
- **Level 4** – Use blocks as a starting point for custom features

---

## Quick Start Options

- **CLI Tool** – Scaffold and install components with `npx venumityui@latest add <component-slug>`
- **Copy & Paste** – Open any component page, inspect the source or individual files, and copy what you need
- **Manual Setup** – Copy files directly from `components/venumity/` into your project

---

## Method 1 — Install with the CLI (Recommended)

Use the `venumityui` CLI to add components directly into your project:

```bash
npx venumityui@latest add <component-slug>

```

### CLI Features

- Fetches single-file and folder-based multi-file components from the registry
- Detects and installs required npm packages and shadcn/ui primitives
- Supports multiple components, `--all`, and `--overwrite`

---

## Method 2 — Copy & Paste Components

1. Browse to `/components/<category>/<subcategory>`
2. Switch between **Preview** and **Source** (or view all files in multi-file components)
3. Copy the code into your project and adjust imports as needed

---

## Method 3 — Manual Setup

#### 1. Create the target folder in your project

```bash
mkdir -p src/components/venumity

```

#### 2. Copy the component file(s)

Copy the `.tsx` file or multi-file folder into your project.

#### 3. Install common dependencies

```bash
npm install framer-motion lucide-react

```

Install any additional packages or shadcn/ui components used by the specific block.

#### 4. Import and render

```tsx
import Component from "@/components/venumity/<category>/<subcategory>/<item>";

export default function HomePage() {
  return (
    <main>
      <Component/>
    </main>
  );
}

```

---

## Learning Resources & Docs

Explore `/resources` for guides, references, and developer tools, or check `/components` to browse all component subcategories and variants.

---

## Common Setup Issues

| Problem | Solution |
| --- | --- |
| **TypeScript errors** | Ensure TypeScript is configured properly and required packages/types are installed |
| **Missing imports** | Check relative or `@/` alias paths in single-file and multi-file components |
| **CLI command not found** | Run via `npx venumityui@latest` with Node.js 18+ |

---

## Updating Components

When components or docs are updated:

- Review recent changes and component source code on the docs site
- Compare your local files against the latest registry version
- Re-run with `--overwrite` if using the CLI and test your build

---

## Community & Feedback

We welcome:

- Bug reports and fixes
- New component ideas and multi-file blocks
- Documentation and MDX improvements
- Resource guides and developer utilities

Your feedback helps shape Venumity UI as the library grows.

---

## Need Help ?

- **Components** – [ui.venumity.com/components](https://www.google.com/search?q=/components)
- **Resources** – [ui.venumity.com/resources](https://www.google.com/search?q=/resources)
- **GitHub Issues** – [Report a bug or request a feature](https://github.com/thevinayakgore/ui.venumity/issues)
- **GitHub Discussions** – [Ask questions or share ideas](https://github.com/thevinayakgore/ui.venumity/discussions)
- **Email** – [thevinayakgore@gmail.com](https://www.google.com/search?q=mailto%3Athevinayakgore%40gmail.com)