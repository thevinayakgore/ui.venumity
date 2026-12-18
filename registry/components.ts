// registry/components.ts
import { createComponents } from "./factories";
import type { ComponentCategory } from "@/types/components";

export const COMPONENTS: ComponentCategory[] = createComponents([
  // ─── AI FEATURES ─────────────────────────────────────────
  {
    category: "AI Features",
    icon: "sparkles",
    subcategories: [
      //       {
      //         name: "AI Analytics",
      //         items: [{ itemName: "Analytics" }],
      //       },
      {
        name: "AI Chat Panels",
        items: [
          {
            itemName: "Gemini Style Chat Shell",
            githubUsername: "thevinayakgore",
          },
          { itemName: "Cursor Style AI Prompt Panel" },
        ],
      },
      //       {
      //         name: "AI Commands",
      //         items: [{ itemName: "Command Bar" }],
      //       },
      //       {
      //         name: "AI Forms",
      //         items: [{ itemName: "Forms" }],
      //       },
      //       {
      //         name: "AI Generators",
      //         items: [{ itemName: "Content Generators" }],
      //       },
      //       {
      //         name: "AI Searches",
      //         items: [{ itemName: "Searches" }],
      //       },
      {
        name: "AI Chat Suggestion",
        items: [{ itemName: "Floating Cards" }, { itemName: "Suggestion Box" }],
      },
      {
        name: "AI Summary",
        items: [{ itemName: "AI Summary Page" }],
      },
    ],
  },

  //   // ─── SECTIONS ────────────────────────────────────────────
  {
    category: "Sections",
    icon: "layout-grid",
    subcategories: [
      {
        name: "Auth Forms",
        newItem: true,
        items: [
          {
            itemName: "Standard Sign In Form",
          },
        ],
      },
      {
        name: "Bento Grids",
        thumbnail: "analytics-stats-bento",
        items: [
          { itemName: "Product Overview Bento" },
          { itemName: "Analytics Stats Bento" },
          { itemName: "Aurora Feature Bento" },
        ],
      },
      {
        name: "Error Pages",
        description:
          "Clean, accessible React and Next.js HTTP error page layouts for 404 Not Found, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 429 rate limits, and 5xx server failures.",
        tags: [
          "error page",
          "404 page",
          "http status pages",
          "not found",
          "500 error",
          "503 maintenance",
          "403 forbidden",
          "429 rate limit",
          "next.js error page",
          "react error ui",
        ],
        newItem: true,
        items: [
          { itemName: "Bad Request 400" },
          { itemName: "Unauthorized 401" },
          { itemName: "Payment Required 402" },
          // { itemName: "Forbidden 403" },
          // { itemName: "Not Found 404" },
          // { itemName: "Method Not Allowed 405" },
          // { itemName: "Request Timeout 408" },
          // { itemName: "Conflict 409" },
          // { itemName: "Gone 410" },
          // { itemName: "Payload Too Large 413" },
          // { itemName: "Unsupported Media Type 415" },
          // { itemName: "Unprocessable Content 422" },
          // { itemName: "Too Many Requests 429" },
          // { itemName: "Internal Server Error 500" },
          // { itemName: "Not Implemented 501" },
          // { itemName: "Bad Gateway 502" },
          // { itemName: "Service Unavailable 503" },
          // { itemName: "Gateway Timeout 504" },
        ],
      },
      {
        name: "Profiles",
        items: [{ itemName: "User Profile" }],
      },
      {
        name: "Testimonials",
        thumbnail: "carousel-testimonial-2",
        items: [
          { itemName: "Minimal Testimonial" },
          { itemName: "Social Testimonial" },
          { itemName: "Company Testimonial" },
          { itemName: "Carousel Testimonial 1" },
          { itemName: "Carousel Testimonial 2" },
        ],
      },
    ],
  },

  //   // ─── COMMERCE ────────────────────────────────────────────
  {
    category: "Commerce",
    icon: "indian-rupee",
    subcategories: [
      //       {
      //         name: "Checkout Forms",
      //         items: [
      //           { itemName: "Basic Checkout Form" },
      //           {
      //             itemName: "Compact Checkout Form",
      //           },
      //           {
      //             itemName: "Floating Checkout Form",
      //           },
      //           {
      //             itemName: "Multi Step Checkout Form",
      //           },
      //           {
      //             itemName: "Split Screen Checkout Form",
      //           },
      //         ],
      //       },
      //       {
      //         name: "Discount Badges",
      //         items: [
      //           {
      //             itemName: "Simple Discount Badge",
      //           },
      //           {
      //             itemName: "Minimal Discount Badge",
      //           },
      //           {
      //             itemName: "Countdown Discount Badge",
      //           },
      //           {
      //             itemName: "Collapse Discount Badge",
      //           },
      //           {
      //             itemName: "Animated Discount Badge",
      //           },
      //         ],
      //       },
      //       {
      //         name: "Offer Banners",
      //         items: [
      //           { itemName: "Simple Offer Banner" },
      //           {
      //             itemName: "Countdown Offer Banner",
      //           },
      //           {
      //             itemName: "Interactive Offer Banner",
      //           },
      //           {
      //             itemName: "Scrolling Offer Banner",
      //           },
      //           { itemName: "Split Offer Banner" },
      //         ],
      //       },
      //       {
      //         name: "Payment Options",
      //         items: [
      //           {
      //             itemName: "Minimal Payment Options",
      //           },
      //           {
      //             itemName: "Payment Methods Cards",
      //           },
      //           {
      //             itemName: "Payment Methods Selector",
      //           },
      //           {
      //             itemName: "Saved Cards Payment Options",
      //           },
      //           {
      //             itemName: "Split Payment Options",
      //           },
      //         ],
      //       },
      //       {
      //         name: "Pricing Cards",
      //         items: [
      //           { itemName: "Simple Pricing Card" },
      //           {
      //             itemName: "Minimal Pricing Card",
      //           },
      //           {
      //             itemName: "Feature Comparison Pricing",
      //           },
      //           { itemName: "Tiered Pricing Card" },
      //           { itemName: "Toggle Pricing Card" },
      //         ],
      //       },
      {
        name: "Pricing Tables",
        newItem: true,
        items: [
          {
            itemName: "Simple Pricing Table",
          },
          {
            itemName: "Standard Pricing Table",
          },
          {
            itemName: "Tiered Pricing Table",
          },
        ],
      },
      {
        name: "Product Cards",
        items: [
          {
            itemName: "Interactive Product Card",
          },
          {
            itemName: "Detailed Product Card",
          },
        ],
      },
      //       {
      //         name: "Product Display",
      //         items: [
      //           {
      //             itemName: "Compact Product Display",
      //           },
      //           {
      //             itemName: "Minimal Product Display",
      //           },
      //           {
      //             itemName: "Interactive Product Display",
      //           },
      //           {
      //             itemName: "Tech Product Display",
      //           },
      //           {
      //             itemName: "Luxury Product Display",
      //           },
      //         ],
      //       },
      //       {
      //         name: "Product Grids",
      //         items: [
      //           {
      //             itemName: "Minimal Product Grid",
      //           },
      //           {
      //             itemName: "Standard Product Grid",
      //           },
      //           {
      //             itemName: "Filters Product Grid",
      //           },
      //           {
      //             itemName: "Featured Product Grid",
      //           },
      //           {
      //             itemName: "Masonry Product Grid",
      //           },
      //         ],
      //       },
      //       {
      //         name: "Shopping Carts",
      //         items: [
      //           {
      //             itemName: "Compact Shopping Cart",
      //           },
      //           {
      //             itemName: "Progress Shopping Cart",
      //           },
      //           {
      //             itemName: "Standard Shopping Cart",
      //           },
      //           {
      //             itemName: "Sidebar Shopping Cart",
      //           },
      //           {
      //             itemName: "Recommendations Shopping Cart",
      //           },
      //         ],
      //       },
      //       {
      //         name: "Wishlist Buttons",
      //         items: [
      //           {
      //             itemName: "Animated Wishlist Button",
      //           },
      //           {
      //             itemName: "Standard Wishlist Button",
      //           },
      //           {
      //             itemName: "Floating Wishlist Button",
      //           },
      //           {
      //             itemName: "Tooltip Wishlist Button",
      //           },
      //           {
      //             itemName: "Toggle Wishlist Button",
      //           },
      //         ],
      //       },
    ],
  },

  //   // ─── BACKGROUND EFFECTS ──────────────────────────────────
  {
    category: "Background Effects",
    icon: "square-terminal",
    subcategories: [
      {
        name: "Gradient Spotlight",
        items: [
          {
            itemName: "Background Gradient Spotlight",
          },
        ],
      },
    ],
  },

  //   // ─── NAVIGATIONS ─────────────────────────────────────────
  {
    category: "Navigations",
    icon: "send",
    subcategories: [
      //       {
      //         name: "Floating Menus",
      //         items: [
      //           { itemName: "Dock Menu" },
      //           { itemName: "Speed Dial Menu" },
      //           { itemName: "Radial Menu" },
      //         ],
      //       },
      {
        name: "Footers",
        items: [{ itemName: "Simple Footer" }, { itemName: "Standard Footer" }],
      },
      //       {
      //         name: "Menu",
      //         items: [
      //           { itemName: "Dropdown Menu" },
      //           { itemName: "Mega Menu" },
      //           { itemName: "Nav Menu" },
      //           { itemName: "Command Palette" },
      //         ],
      //       },
      {
        name: "Navbars",
        thumbnail: "sticky-glass-navbar",
        items: [
          { itemName: "Standard Navbar" },
          { itemName: "Sticky Glass Navbar" },
        ],
      },
    ],
  },

  //   // ─── DASHBOARDS ──────────────────────────────────────────
  {
    category: "Dashboards",
    icon: "chart-no-axes-combined",
    subcategories: [
      {
        name: "Financial",
        kind: "multi",
        items: [
          { itemName: "Analytics Dashboard" },
          { itemName: "Personal Finance Dashboard" },
        ],
      },
    ],
  },

  //   // ─── PAGE SECTIONS ───────────────────────────────────────
  //   {
  //     category: "Page Sections",
  //     icon: "layout-panel-top",
  //     subcategories: [
  //       {
  //         name: "About Section",
  //         items: [
  //           { itemName: "Basic About Section" },
  //           {
  //             itemName: "Minimal About Section",
  //           },
  //           {
  //             itemName: "Minimal About Section 2",
  //           },
  //           { itemName: "Minimal Profile" },
  //           {
  //             itemName: "Skills Grid About Section",
  //           },
  //           {
  //             itemName: "Split About Image Focus",
  //           },
  //           { itemName: "Split Image About" },
  //           {
  //             itemName: "Statistics About Section",
  //           },
  //           { itemName: "Story Telling About" },
  //           { itemName: "Team About Section" },
  //           {
  //             itemName: "Timeline About Journey",
  //           },
  //           {
  //             itemName: "Timeline About Section",
  //           },
  //           {
  //             itemName: "Timeline About Section 2",
  //           },
  //           {
  //             itemName: "Values About Section",
  //           },
  //           {
  //             itemName: "Values Columns About Section",
  //           },
  //           { itemName: "Values Driven About" },
  //         ],
  //       },
  //       {
  //         name: "Contact Section",
  //         items: [
  //           { itemName: "Basic Contact Form" },
  //           { itemName: "Card Grid Contact" },
  //           { itemName: "Compact Contact Bar" },
  //           {
  //             itemName: "Compact Inline Status",
  //           },
  //           { itemName: "Compact Micro Faq" },
  //           {
  //             itemName: "Contact Side Info Panel",
  //           },
  //           { itemName: "Faq Contact" },
  //           { itemName: "Map Contact" },
  //           { itemName: "Map Contact 2" },
  //           { itemName: "Minimal Contact" },
  //           { itemName: "Multi Step Contact" },
  //           { itemName: "Simple Contact Card" },
  //           {
  //             itemName: "Simple Contact Card 2",
  //           },
  //           {
  //             itemName: "Social Media Contact",
  //           },
  //           {
  //             itemName: "Support Tiers Contact",
  //           },
  //         ],
  //       },
  //       {
  //         name: "CTA Section",
  //         items: [
  //           { itemName: "Basic Cta" },
  //           { itemName: "Comparison Cta" },
  //           { itemName: "Countdown Cta" },
  //           { itemName: "Email Capture Cta" },
  //           { itemName: "Features Cta" },
  //           { itemName: "Gradient Cta" },
  //           { itemName: "Input Field Cta" },
  //           { itemName: "Primary Cta Banner" },
  //           { itemName: "Progress Hint Cta" },
  //           { itemName: "Simple Cta" },
  //           { itemName: "Social Proof Cta" },
  //           { itemName: "Split Cta" },
  //           { itemName: "Subtle Cta Strip" },
  //           { itemName: "Testimonials Cta" },
  //           { itemName: "Two Actions Cta" },
  //         ],
  //       },
  //       {
  //         name: "Features Section",
  //         items: [
  //           {
  //             itemName: "Alternating Features",
  //           },
  //           { itemName: "Bento Features" },
  //           {
  //             itemName: "Comparison Columns Features",
  //           },
  //           { itemName: "Comparison Features" },
  //           {
  //             itemName: "Comparison Table Features",
  //           },
  //           { itemName: "Grid Features" },
  //           { itemName: "Grid Features 2" },
  //           {
  //             itemName: "Highlighted Card Features",
  //           },
  //           { itemName: "Icons Row Features" },
  //           {
  //             itemName: "Interactive Features Showcase",
  //           },
  //           {
  //             itemName: "Minimal Features Grid",
  //           },
  //           {
  //             itemName: "Side By Side Features",
  //           },
  //           {
  //             itemName: "Steps Layout Features",
  //           },
  //           { itemName: "Tab Features" },
  //           { itemName: "Tabs Features" },
  //         ],
  //       },
  //       {
  //         name: "Footer Section",
  //         items: [
  //           {
  //             itemName: "Compact Sitemap Footer",
  //           },
  //           { itemName: "Contact Footer" },
  //           {
  //             itemName: "Footer Centered Minimal",
  //           },
  //           {
  //             itemName: "Footer Simple Columns",
  //           },
  //           { itemName: "Legal Strip Footer" },
  //           { itemName: "Minimal Footer" },
  //           { itemName: "Newsletter Footer" },
  //           { itemName: "Newsletter Footer 2" },
  //           {
  //             itemName: "Simple Footer Section",
  //           },
  //           {
  //             itemName: "Standard Footer Section",
  //           },
  //         ],
  //       },
  //       {
  //         name: "Hero Section",
  //         items: [
  //           { itemName: "Animated Hero" },
  //           {
  //             itemName: "Animated Particles Hero",
  //           },
  //           { itemName: "Centered Hero" },
  //           { itemName: "Centered Hero 2" },
  //           {
  //             itemName: "Centered Hero Primary Cta",
  //           },
  //           { itemName: "Email Capture Hero" },
  //           { itemName: "Gradient Hero" },
  //           { itemName: "Image Hero" },
  //           {
  //             itemName: "Inline Video Cta Hero",
  //           },
  //           { itemName: "Split Hero" },
  //           {
  //             itemName: "Split Hero Preview Card",
  //           },
  //           { itemName: "Stats Counter Hero" },
  //           { itemName: "Stats Row Hero" },
  //           { itemName: "Tagline Strip Hero" },
  //           { itemName: "Video Hero" },
  //         ],
  //       },
  //       {
  //         name: "Navbar Section",
  //         items: [
  //           { itemName: "Centered Navbar" },
  //           {
  //             itemName: "Compact Pills Navbar",
  //           },
  //           { itemName: "Cta Badge Navbar" },
  //           { itemName: "Dashboard Navbar" },
  //           { itemName: "Dropdown Navbar" },
  //           { itemName: "Logo Links Navbar" },
  //           {
  //             itemName: "Secondary Row Navbar",
  //           },
  //           { itemName: "Simple Navbar" },
  //           { itemName: "Transparent Navbar" },
  //           {
  //             itemName: "Underline Active Navbar",
  //           },
  //         ],
  //       },
  //       {
  //         name: "Pricing Section",
  //         items: [
  //           { itemName: "Comparison Pricing" },
  //           {
  //             itemName: "Pricing Feature Comparison",
  //           },
  //           {
  //             itemName: "Pricing Notes Column",
  //           },
  //           { itemName: "Pricing Single Card" },
  //           { itemName: "Pricing Toggle Hint" },
  //           { itemName: "Pricing Two Tiers" },
  //           { itemName: "Single Plan Pricing" },
  //           {
  //             itemName: "Three Column Pricing",
  //           },
  //           { itemName: "Toggle Pricing" },
  //           { itemName: "Usage Based Pricing" },
  //         ],
  //       },
  //       {
  //         name: "Team Section",
  //         items: [
  //           { itemName: "Cards Team" },
  //           { itemName: "Grid Team" },
  //           { itemName: "List Team" },
  //           { itemName: "Minimal Team" },
  //           { itemName: "Quote Team" },
  //         ],
  //       },
  //       {
  //         name: "Testimonial Section",
  //         items: [
  //           {
  //             itemName: "Carousel Testimonials",
  //           },
  //           { itemName: "Grid Testimonials" },
  //           {
  //             itemName: "Masonry Testimonials",
  //           },
  //           {
  //             itemName: "Metrics Testimonials",
  //           },
  //           {
  //             itemName: "Testimonial Cards Grid",
  //           },
  //           {
  //             itemName: "Testimonial Carousel Dots",
  //           },
  //           {
  //             itemName: "Testimonial Highlight Single",
  //           },
  //           {
  //             itemName: "Testimonial Logo Row",
  //           },
  //           {
  //             itemName: "Testimonial Quote Stack",
  //           },
  //           { itemName: "Video Testimonials" },
  //         ],
  //       },
  //     ],
  //   },

  //   // ─── SUPPORT ─────────────────────────────────────────────
  {
    category: "Support",
    icon: "life-buoy",
    subcategories: [
      //       {
      //         name: "Contacts",
      //         items: [
      //           {
      //             itemName: "3D Tilt Card Staggered Items",
      //           },
      //           { itemName: "Basic Grid" },
      //           { itemName: "Basic Grid 2" },
      //           {
      //             itemName: "Card Grid Contact Info",
      //           },
      //           { itemName: "Compact Bar" },
      //           { itemName: "Compact Cards" },
      //           { itemName: "Detailed Card" },
      //           {
      //             itemName: "Drag To Reveal Card Stack",
      //           },
      //           {
      //             itemName: "Expandable Channel Selector",
      //           },
      //           {
      //             itemName: "Floating Contact Info",
      //           },
      //           {
      //             itemName: "Hover Reveal Details",
      //           },
      //           {
      //             itemName: "Interactive Dashboard",
      //           },
      //           {
      //             itemName: "Interactive Map Contact Info",
      //           },
      //           { itemName: "Modern Layout" },
      //           {
      //             itemName: "Pulsing Online Status",
      //           },
      //           { itemName: "Sidebar Style" },
      //           { itemName: "Split Contact Info" },
      //           { itemName: "Status Chip" },
      //           { itemName: "Studio Overview" },
      //           { itemName: "Support Channels" },
      //         ],
      //       },
      {
        name: "FAQ",
        thumbnail: "icon-style-faq",
        items: [
          { itemName: "Single Open FAQ" },
          { itemName: "Multiple Open FAQ" },
          { itemName: "Masonry grid FAQ" },
          { itemName: "Icon Style FAQ" },
        ],
      },
      //       {
      //         name: "Help Widget",
      //         items: [
      //           { itemName: "AI Assistant" },
      //           { itemName: "Basic Help Widgets" },
      //           {
      //             itemName: "Chat Widget Help Widgets",
      //           },
      //           {
      //             itemName: "Comprehensive Dashboard",
      //           },
      //           { itemName: "Contextual Help" },
      //           {
      //             itemName: "Draggable Support Dock Mini Inbox",
      //           },
      //           {
      //             itemName: "Floating Action Button",
      //           },
      //           {
      //             itemName: "Knowledge Tree Help Widgets",
      //           },
      //           {
      //             itemName: "Multi State Floating Launcher",
      //           },
      //           { itemName: "Quick Help Widgets" },
      //           { itemName: "Side Panel" },
      //           {
      //             itemName: "Ticket Status Help Widgets",
      //           },
      //         ],
      //       },
      //       {
      //         name: "Support Card",
      //         items: [
      //           { itemName: "Basic Information" },
      //           { itemName: "Basic Support Card" },
      //           { itemName: "Emergency Contact" },
      //           { itemName: "Interactive Request" },
      //           {
      //             itemName: "Pricing Support Card",
      //           },
      //           {
      //             itemName: "Service Level Agreement",
      //           },
      //           { itemName: "Status Support Card" },
      //           { itemName: "Team Contact" },
      //           {
      //             itemName: "Team Member Support Card",
      //           },
      //           {
      //             itemName: "Ticket Detail Support Card",
      //           },
      //           { itemName: "What Happens Next" },
      //         ],
      //       },
    ],
  },
]);
