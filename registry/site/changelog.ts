// registry/site/changelog.ts
export interface ChangelogLink {
  name: string;
  href: string;
}

export interface ChangelogItem {
  title: string;
  date: string;
  covers?: string[];
  gallery?: string[];
  links?: ChangelogLink[];
}

export interface ChangelogCategory {
  year: string;
  items: ChangelogItem[];
}

export const CHANGELOGS: ChangelogCategory[] = [
  {
    year: "2026",
    items: [
      {
        title: "📄 Added Error Pages : 400, 401 & 402",
        date: "Dec-18-2026",
        covers: ["bad-request-400"],
        gallery: [
          "bad-request-400",
          "unauthorized-401",
          "payment-required-402",
        ],
        links: [
          {
            name: "Error Pages",
            href: "/components/sections/error-pages",
          },
        ],
      },
      {
        title: "🧩 Added Primitives : Switch, OTP Input & Slider",
        date: "Dec-14-2026",
        covers: ["switch", "otp-input", "slider"],
        gallery: [
          "alphanumeric-masked-otp",
          "stripes-slider",
          "range-ticks-slider",
          "card-resend-otp",
          "marks-slider",
          "switch-group",
        ],
        links: [
          {
            name: "Switch",
            href: "/primitives/forms/switch",
          },
          {
            name: "OTP Input",
            href: "/primitives/forms/otp-input",
          },
          {
            name: "Slider",
            href: "/primitives/forms/slider",
          },
        ],
      },
      {
        title: "⚡ CLI v1.1.2 : Production Registry Base URL Fix",
        date: "Dec-04-2026",
        covers: ["cli-v1.1.2"],
        links: [
          {
            name: "CLI v1.1.2",
            href: "https://www.npmjs.com/package/venumityui?activeTab=readme",
          },
        ],
      },
      {
        title:
          "⚡ CLI v1.1.1 : Scoped `/r/[name]` Resolution & Safe `components.json` Config",
        date: "Dec-04-2026",
        covers: ["cli-v1.1.1"],
        links: [
          {
            name: "CLI v1.1.1",
            href: "https://www.npmjs.com/package/venumityui?activeTab=readme",
          },
        ],
      },
      {
        title:
          "⚡ CLI v1.1.0 : shadcn @venumityui Registry & Other small updates",
        date: "Dec-04-2026",
        covers: ["cli-v1.1.0"],
        links: [
          {
            name: "CLI v1.1.0",
            href: "https://www.npmjs.com/package/venumityui?activeTab=readme",
          },
        ],
      },
      {
        title: "🔍 SEO, SSR, YouTube Lazy-Loading & README Contributors Update",
        date: "Dec-04-2026",
        links: [
          {
            name: "ui.venumity/README.md",
            href: "https://github.com/thevinayakgore/ui.venumity/blob/main/README.md",
          },
        ],
      },
      {
        title: "⚡ CLI v1.0.7 : Folder-Based Resolution & README.md Update",
        date: "Dec-03-2026",
        covers: ["cli-v1.0.7"],
        links: [
          {
            name: "CLI v1.0.7",
            href: "https://www.npmjs.com/package/venumityui?activeTab=readme",
          },
        ],
      },
      {
        title:
          "🎉 Release Update : Static Generation with MDX Content & Updated Component Rendering",
        date: "Dec-03-2026",
        covers: ["content-folder", "contributors"],
      },
      {
        title: "🔌 Registry API Updates, CORS & MCP Preparation",
        date: "Dec-02-2026",
      },
      {
        title: "🧩 Added Primitives : Dialog, Drawer & Sheet",
        date: "Nov-29-2026",
        covers: ["dialog", "bottom-drawer", "sheet"],
        gallery: [
          "dialog",
          "drawer",
          "sheet",
          "blur-dialog",
          "action-drawer",
          "persistent-sheet",
        ],
        links: [
          {
            name: "Dialog",
            href: "/primitives/overlays/dialog",
          },
          {
            name: "Drawer",
            href: "/primitives/overlays/drawer",
          },
          {
            name: "Sheet",
            href: "/primitives/overlays/sheet",
          },
        ],
      },
      {
        title: "🧩 Added Primitives : Card, Carousel & Pagination",
        date: "Nov-29-2026",
        covers: ["carousel", "card", "pagination"],
        gallery: [
          "card",
          "action-card",
          "thumbnails-carousel",
          "split-showcase-carousel",
          "pagination",
          "named-pagination",
        ],
        links: [
          {
            name: "Card",
            href: "/primitives/layouts/card",
          },
          {
            name: "Carousel",
            href: "/primitives/layouts/carousel",
          },
          {
            name: "Pagination",
            href: "/primitives/navigations/pagination",
          },
        ],
      },
      {
        title: "📊 New Charts : Line Charts & Pie Charts",
        date: "Nov-26-2026",
        covers: ["line-chart"],
        gallery: ["step-line-chart", "multiple-line-chart", "label-line-chart"],
        links: [
          {
            name: "Line Charts",
            href: "/primitives/charts/line-chart",
          },
          {
            name: "Pie Charts",
            href: "/primitives/charts/pie-chart",
          },
        ],
      },
      {
        title: "🧹 Cleaned Unused Thumbnails",
        date: "Nov-26-2026",
        covers: ["api-thumbnails"],
        links: [
          {
            name: "/api/thumbnails",
            href: "/api/thumbnails",
          },
        ],
      },
      {
        title: "📊 New Charts : Bar Charts & Area Charts",
        date: "Nov-24-2026",
        covers: ["area-chart"],
        gallery: [
          "monotone-area-chart",
          "gradient-area-chart",
          "stacked-area-chart",
          "stacked-bar-chart",
          "single-bar-chart",
          "mixed-bar-chart",
        ],
        links: [
          {
            name: "Bar Charts",
            href: "/primitives/charts/area-chart",
          },
          {
            name: "Area Charts",
            href: "/primitives/charts/bar-chart",
          },
        ],
      },
      {
        title: "⚡ Unified Directory & CLI Installation Update",
        date: "Nov-21-2026",
        covers: ["cli-v1.0.6"],
        links: [
          {
            name: "CLI v1.0.6",
            href: "https://www.npmjs.com/package/venumityui?activeTab=readme",
          },
        ],
      },
      {
        title: "✅ Added Legal Pages",
        date: "Nov-05-2026",
        links: [
          {
            name: "MIT License",
            href: "/legal/license",
          },
          {
            name: "Terms and Conditions",
            href: "/legal/terms",
          },
          {
            name: "Privacy Policy",
            href: "/legal/privacy",
          },
        ],
      },
      {
        title:
          "🎉 Major Release : New Primitives, Components & Resources with completely reimagined Architecture",
        date: "Oct-31-2026",
        covers: ["redesign", "primitives"],
        gallery: [
          "audio",
          "attachment",
          "backend",
          "skeleton",
          "gemini-style-chat-shell",
          "lessons",
        ],
        links: [
          {
            name: "Primitives",
            href: "/primitives",
          },
          {
            name: "Components",
            href: "/components",
          },
          {
            name: "npm version v1.0.5",
            href: "https://www.npmjs.com/package/venumityui",
          },
        ],
      },
      {
        title: "🚀 New in CLI v1.0.4 : Multi-Package Manager Support",
        date: "Sep-26-2026",
        covers: ["npm-cli-update", "cli-update"],
        links: [
          {
            name: "CLI Documentation",
            href: "https://www.npmjs.com/package/venumityui",
          },
          {
            name: "Components",
            href: "/components",
          },
        ],
      },
      {
        title: "🚀 Venumity UI CLI v1.0.0",
        date: "Jun-19-2026",
        covers: ["cli-release", "cli-bar", "compo-list", "cli-help"],
        links: [
          {
            name: "CLI Documentation",
            href: "https://www.npmjs.com/package/venumityui",
          },
        ],
      },
      {
        title: "🎨 Site Redesign, SEO & llms.txt Added",
        date: "Jun-19-2026",
        covers: [
          "site-design-1",
          "site-design-2",
          "site-design-3",
          "site-design-4",
        ],
        links: [
          {
            name: "Live Website",
            href: "https://ui.venumity.com",
          },
          {
            name: "llms.txt",
            href: "/llms.txt",
          },
        ],
      },
      {
        title: "🧩 122+ New Components",
        date: "Jun-19-2026",
        covers: ["components-page", "real-time-filterable-table"],
        links: [
          {
            name: "Browse All Components",
            href: "/components",
          },
          {
            name: "Resources",
            href: "/resources",
          },
        ],
      },
      {
        title: "🔎 Component Search & Advanced Filtering",
        date: "May-28-2026",
        covers: ["site-searchbar"],
      },
      {
        title: "🧭 New Background-Effect Components",
        date: "Apr-21-2026",
        covers: ["gradient-spotlight-1"],
        links: [
          {
            name: "Navbar",
            href: "/components?category=navbar",
          },
          {
            name: "Background Effects",
            href: "/components?category=background-effects",
          },
        ],
      },
      {
        title: "📱 Full Site Responsiveness",
        date: "Apr-5-2026",
      },
      {
        title: "💰 Pricing Table Components",
        date: "Mar-11-2026",
        covers: ["pricing-table-2", "tiered-pricing-card"],
        links: [
          {
            name: "Pricing Table Components",
            href: "/components?category=pricing",
          },
        ],
      },
      {
        title: "🚀 Venumity UI - Initial Launch",
        date: "Jan-26-2026",
        covers: ["brand-logo"],
        links: [
          {
            name: "Website",
            href: "https://ui.venumity.com",
          },
          {
            name: "github/ui.venumity",
            href: "https://github.com/thevinayakgore/ui.venumity",
          },
          {
            name: "Components",
            href: "https://ui.venumity.com/components",
          },
          {
            name: "Docs",
            href: "https://ui.venumity.com/docs/introduction",
          },
        ],
      },
    ],
  },
];
