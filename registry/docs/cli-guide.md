<div align="left">

# Venumity UI CLI ⚡

  <h3>⚡ The fastest way to add production-ready components to your Next.js project</h3>
  
  [![npm version](https://img.shields.io/npm/v/venumityui.svg)](https://www.npmjs.com/package/venumityui)
  [![npm downloads](https://img.shields.io/npm/dm/venumityui.svg)](https://www.npmjs.com/package/venumityui)
  [![MIT License](https://img.shields.io/npm/l/venumityui.svg)](LICENSE)
  
  <p>Copy, install, customize, and ship UI components faster than ever! ✨</p>
</div>

---

## 📖 What is Venumity UI CLI?

The **Venumity UI CLI** is a command-line tool that lets you scaffold and install React, Next.js, and Tailwind CSS components directly into your project from the Venumity registry.

Instead of manually copying files and tracking dependencies, the CLI helps you:

- ✅ Fetch component source files from the registry
- ✅ Detect and install required npm dependencies
- ✅ Install required shadcn/ui primitives when referenced
- ✅ Place single-file and folder-based components into clean target paths
- ✅ Bootstrap a Next.js + TypeScript + Tailwind CSS project if needed

---

## 🚀 Quick Start

### Install a Component

```bash
npx venumityui@latest add <component-slug>

```

The CLI will:

1. Check for an existing Next.js project (`package.json`)
2. Offer project setup (Next.js + TypeScript + Tailwind CSS + shadcn/ui) if none is present
3. Fetch the component source or multi-file bundle from the registry
4. Install detected npm and shadcn/ui dependencies
5. Write the component files ready for import

---

## 📦 Installation

### Run with `npx` (Recommended)

```bash
npx venumityui@latest <command>

```

### Global Installation

```bash
npm install -g venumityui

```

Then run:

```bash
venumityui <command>

```

---

## 🎯 Commands

### Install Components — `add`

```bash
npx venumityui@latest add <component> [more-components...]

```

**Options:**

- `--overwrite, -o` — Overwrite existing files
- `--all` — Install all available components from the registry
- `--no-analytics` — Disable anonymous CLI usage telemetry

**Examples:**

```bash
# Install a single component
npx venumityui@latest add analytics-dashboard

# Install a multi-file / folder-based component
npx venumityui@latest add personal-finance-dashboard

# Install multiple components at once
npx venumityui@latest add analytics-dashboard personal-finance-dashboard

# Install all components
npx venumityui@latest add --all

# Overwrite existing files
npx venumityui@latest add analytics-dashboard --overwrite

```

---

### Browse Components — `list`

```bash
npx venumityui@latest list

```

**Options:**

* `--category, -c <category>` — Filter by category slug (e.g., `dashboards`, `ai-features`)

**Examples:**

```bash
# List all components
npx venumityui@latest list

# Filter by category
npx venumityui@latest list --category dashboards

```

---

### Search Components — `search`

```bash
npx venumityui@latest search <query>

```

**Examples:**

```bash
npx venumityui@latest search dashboard
npx venumityui@latest search chat
npx venumityui@latest search finance

```

---

### Component Details — `info`

```bash
npx venumityui@latest info <component-slug>

```

**Example:**

```bash
npx venumityui@latest info personal-finance-dashboard

```

---

### List Categories — `categories`

```bash
npx venumityui@latest categories

```

---

### List Subcategories — `subcategory`

```bash
npx venumityui@latest subcategory <category-slug>

```

**Example:**

```bash
npx venumityui@latest subcategory dashboards

```

---

## 🧩 Component & Folder Structure

Components live under `components/venumity/<category>/<subcategory>/` and follow three main patterns:

### 1. Single-File Components

Stored directly inside the subcategory folder as `<item-slug>.tsx` (or `<item-slug>-*.tsx` variants):

```text
components/venumity/
  └── <category>/
      └── <subcategory>/
          ├── <item-slug>.tsx
          └── <variant-slug>.tsx

```

### 2. Multi-File / Folder-Based Components

Stored inside a dedicated `<item-slug>/` folder with an entry file (`index.tsx` or `<item-slug>.tsx`) plus supporting modules:

```text
components/venumity/
  └── <category>/
      └── <subcategory>/
          └── <item-slug>/
              ├── index.tsx
              ├── ...subcomponents.tsx
              └── ...helpers.ts

```

### 3. Subcategory Demos & Docs

Subcategories may include optional `demo.tsx` preview files and corresponding documentation in `content/components/<category>/<subcategory>.mdx`.

---

## 🔧 Auto-Dependency Installation

### npm Packages

The CLI scans component files for third-party imports and installs missing packages automatically:

```tsx
import { BarChart, Bar } from "recharts";
import { format } from "date-fns";

```

### shadcn/ui Components

When components import from `@/components/ui/*`, matching shadcn/ui components can be installed automatically:

```tsx
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

```

---

## 🏗️ How It Works

1. **Project Detection:** Checks for `package.json` and Next.js project structure.
2. **Project Setup (Optional):** Initializes Next.js, TypeScript, Tailwind CSS, and shadcn/ui if starting in an empty directory.
3. **Registry Fetch:** Retrieves component metadata, file list, and source code from the Venumity API/registry.
4. **Dependency Resolution:** Scans files for npm packages and shadcn/ui primitives.
5. **File Generation:** Creates directories and writes single or multi-file component sources.
6. **Ready to Ship:** Import and render the component in your app.

---

## 💻 Example Workflow

```bash
# 1. Create a directory and run add
mkdir my-app && cd my-app
npx venumityui@latest add personal-finance-dashboard

# 2. Start the dev server
npm run dev

```

```tsx
// app/page.tsx
import PersonalFinanceDashboard from "@/components/venumity/dashboards/financial/personal-finance-dashboard";

export default function HomePage() {
  return (
    <main>
      <PersonalFinanceDashboard/>
    </main>
  );
}

```

---

## 🛠️ Tech Stack

- **Node.js** — Runtime environment
- **Commander** — CLI command & flag parsing
- **Chalk & Gradient-string** — Terminal styling
- **Inquirer** — Interactive prompts
- **Ora & Boxen** — Spinners and CLI output boxes
- **Execa** — Package manager & subprocess execution
- **Fetch API** — Registry communication

---

## 🤝 Contributing

### 1. Clone & Install

```bash
git clone [https://github.com/thevinayakgore/ui.venumity.git](https://github.com/thevinayakgore/ui.venumity.git)
cd ui.venumity
npm install

```

### 2. Set Up CLI Package

```bash
cd cli
npm install
npm link

```

### 3. Test Commands Locally

```bash
venumityui list
venumityui add <component-slug>

```

### CLI Package Structure

```text
cli/
├── bin/
│   └── venumity.js
├── src/
│   ├── index.js
│   ├── commands/
│   │   ├── add.js
│   │   ├── list.js
│   │   ├── search.js
│   │   ├── info.js
│   │   ├── categories.js
│   │   └── subcategory.js
│   ├── utils/
│   │   ├── api.js
│   │   ├── file-system.js
│   │   └── project-manager.js
│   └── constants.js
├── package.json
└── README.md

```

---

## 🔐 Privacy & Analytics

Anonymous usage telemetry (such as command/install counts) helps improve the CLI. No personal data, file contents, or project paths are collected.

Opt out anytime with `--no-analytics`:

```bash
npx venumityui@latest add <component-slug> --no-analytics

```

---

## ❓ Troubleshooting

### CLI not found via `venumityui`

Use `npx` or install globally:

```bash
npx venumityui@latest list
# or
npm install -g venumityui

```

### Component not found

Verify the slug via `list` or `search`:

```bash
npx venumityui@latest list
npx venumityui@latest search <keyword>

```

### Manual project / shadcn setup

```bash
npx create-next-app@latest my-app --typescript --tailwind
cd my-app
npx shadcn@latest init
npm install class-variance-authority clsx tailwind-merge lucide-react

```

---

## 📚 Resources

- **Website:** [ui.venumity.com](https://ui.venumity.com)
- **Components:** [ui.venumity.com/components](https://ui.venumity.com/components)
- **GitHub:** [github.com/thevinayakgore/ui.venumity](https://github.com/thevinayakgore/ui.venumity)
- **NPM:** [npmjs.com/package/venumityui](https://www.npmjs.com/package/venumityui)
- **Issues:** [github.com/thevinayakgore/ui.venumity/issues](https://github.com/thevinayakgore/ui.venumity/issues)

---

## 📄 License

MIT © [The Vinayak Gore](https://github.com/thevinayakgore)

---

<div align="center">
  Made with ❤️ by <a href="https://github.com/thevinayakgore">The Vinayak Gore</a>
  <br />
  <sub>Built for the open-source community</sub>
</div>