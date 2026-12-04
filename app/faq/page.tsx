// app/faq/page.tsx
import { Metadata } from "next";
import { website } from "@/lib/brand";
import FAQClient from "./page.client";
import { FAQ_DATA } from "@/registry/site/faq";

const baseUrl = (website || "https://ui.venumity.com").replace(/\/+$/, "");

export const metadata: Metadata = {
  title: "FAQ – Frequently Asked Questions | Venumity UI",
  description:
    "Explore everything about Venumity UI from beautifully crafted React & Next.js components and modern layouts to customization, CLI installation, licensing, and integrations.",
  metadataBase: new URL(baseUrl),
  alternates: { canonical: `${baseUrl}/faq` },
  openGraph: {
    title: "FAQ – Frequently Asked Questions | Venumity UI",
    description:
      "Explore everything about Venumity UI from beautifully crafted React & Next.js components and modern layouts to customization, CLI installation, licensing, and integrations.",
    url: `${baseUrl}/faq`,
    siteName: "Venumity UI",
    images: [{ url: `${baseUrl}/bg.webp`, width: 1200, height: 630, alt: "Venumity UI FAQ" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FAQ – Frequently Asked Questions | Venumity UI",
    description:
      "Explore everything about Venumity UI from beautifully crafted React & Next.js components and modern layouts to customization, CLI installation, licensing, and integrations.",
    images: [`${baseUrl}/bg.webp`],
    creator: "@thevinayakgore",
  },
  robots: { index: true, follow: true },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_DATA.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

export default function FAQPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <FAQClient />
    </>
  );
}