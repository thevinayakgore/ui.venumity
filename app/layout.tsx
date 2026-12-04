// app/layout.tsx
import "./globals.css";
import fs from "fs";
import path from "path";
import { cn } from "@/lib/utils";
import Script from "next/script";
import MainLayout from "./mainlayout";
import { website } from "@/lib/brand";
import type { Metadata, Viewport } from "next";
import { toKebabCase } from "@/utils/slug-kebab";
import { Toaster } from "@/components/ui/sonner";
import { COMPONENTS } from "@/registry/components";
import { Analytics } from "@vercel/analytics/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import Footer from "@/components/site/navigations/footer";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ThemeProvider } from "@/components/utility/theme-provider";
import { SearchProvider } from "@/components/site/navigations/search";
import { Geist, Geist_Mono, Instrument_Sans } from "next/font/google";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const THUMBNAILS_DIR = path.join(process.cwd(), "public", "thumbnails");

function getAvailableWebpThumbnails(): Set<string> {
  try {
    if (!fs.existsSync(THUMBNAILS_DIR)) return new Set();
    return new Set(
      fs
        .readdirSync(THUMBNAILS_DIR, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith(".webp"))
        .map((entry) => entry.name.replace(/\.webp$/, "")),
    );
  } catch {
    return new Set();
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = (website || "https://ui.venumity.com").replace(/\/+$/, "");
  const categories = COMPONENTS.map((cat) => cat.name).join(", ");
  const subcategoryNames = COMPONENTS.flatMap((cat) =>
    cat.subcategories.map((sub) => sub.name),
  );
  const componentItems = COMPONENTS.flatMap((cat) =>
    cat.subcategories.flatMap((sub) => sub.items.map((item) => item.itemName)),
  );

  const description = `Venumity UI: free, open-source React & Next.js components. ${COMPONENTS.length} categories, ${subcategoryNames.length} subcategories, ${componentItems.length} components. Includes ${categories}. Built with Tailwind CSS, shadcn/ui, and Framer Motion. Copy-paste ready, MIT licensed.`;

  const availableThumbs = getAvailableWebpThumbnails();
  const matchedThumbs = componentItems
    .map((itemName) => ({
      itemName,
      slug: toKebabCase(itemName),
    }))
    .filter(({ slug }) => availableThumbs.has(slug))
    .slice(0, 10)
    .map(({ itemName, slug }) => ({
      url: `${baseUrl}/thumbnails/${slug}.webp`,
      width: 1200,
      height: 630,
      alt: `${itemName} component preview`,
    }));

  const ogImages =
    matchedThumbs.length > 0
      ? matchedThumbs
      : [
          {
            url: `${baseUrl}/bg.webp`,
            width: 1200,
            height: 630,
            alt: "Venumity UI — React & Next.js Component Library",
          },
        ];

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: "Venumity UI",
      template: "%s | Venumity UI",
    },
    description,
    keywords: [
      "Venumity UI",
      "open source UI",
      "React components",
      "Next.js components",
      "Tailwind CSS",
      "shadcn/ui",
      "Framer Motion",
      "MIT license",
      "copy paste components",
      ...categories.split(", "),
      ...subcategoryNames,
      ...componentItems.slice(0, 20),
    ],
    authors: [{ name: "Venumity" }],
    creator: "Venumity",
    publisher: "Venumity",
    formatDetection: { email: false, address: false, telephone: false },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      type: "website",
      url: baseUrl,
      title: "Venumity UI – Beautiful React Next.js Components",
      description,
      siteName: "Venumity UI",
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title: "Venumity UI – Free Open Source React Components",
      description,
      images: ogImages.map((img) => img.url),
      creator: "@thevinayakgore",
    },
    alternates: { canonical: baseUrl },
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || "",
      yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || "",
      other: {
        "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION || "",
      },
    },
    other: {
      "application-name": "Venumity UI",
      "apple-mobile-web-app-capable": "yes",
      "mobile-web-app-capable": "yes",
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const baseUrl = (website || "https://ui.venumity.com").replace(/\/+$/, "");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "Venumity UI",
        url: baseUrl,
        description:
          "Free React and Next.js components, resources, and documentation.",
        potentialAction: {
          "@type": "SearchAction",
          target: `${baseUrl}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        name: "Venumity",
        url: "https://www.venumity.com",
        logo: `${baseUrl}/logo.webp`,
        description:
          "Venumity is a design system and component library ecosystem for React and Next.js.",
        sameAs: [
          "https://github.com/thevinayakgore",
          "https://twitter.com/thevinayakgore",
          "https://linkedin.com/in/thevinayakgore",
          "https://youtube.com/@TheVinayakGore",
        ],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "Support",
          url: "https://github.com/thevinayakgore/ui.venumity/issues",
        },
      },
      {
        "@type": "SoftwareApplication",
        name: "Venumity UI",
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Web",
        description:
          "Free, open-source React and Next.js component library built with Tailwind CSS and shadcn/ui.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        license: "https://opensource.org/licenses/MIT",
        downloadUrl: baseUrl,
        softwareVersion: "1.0.0",
      },
    ],
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={cn("font-sans", instrumentSans.variable)}
    >
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#ff7200" />
        <Script
          id="json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd),
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          enableSystem
          attribute="class"
          defaultTheme="dark"
          disableTransitionOnChange
        >
          <TooltipProvider>
            <SearchProvider>
              <MainLayout>
                <Toaster />
                <Analytics />
                <SpeedInsights />
                {children}
                <Footer />
              </MainLayout>
            </SearchProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}