# 🚀 Sanity CMS + Next.js, TypeScript & Tailwind CSS Cheat Sheet

---

## 1. 🏗️ **Architecture & Core Concepts**

```text
Editors ──▶ Sanity Studio (/studio) ──▶ Content Lake (Cloud) ──▶ GROQ API ──▶ Next.js UI
```

* **Content Lake:** Cloud-hosted structured JSON database.
* **Sanity Studio:** React-based customizable editing interface (runs locally at `http://localhost:3000/studio`).
* **Dataset:** Separate content environments (e.g., `production`, `development`).
* **Portable Text:** Rich text stored as structured JSON arrays rather than raw HTML.

---

## 2. ⚡ **Project Setup & Environment**

### **CLI Initialization**

```bash
# 1. Create Next.js app (TypeScript + Tailwind CSS)
# Interactive prompts:
# - TypeScript? -> Yes
# - ESLint? -> Yes
# - Tailwind CSS? -> Yes
# - `src/` directory? -> No (or Yes, adjust import paths like @/ accordingly)
# - App Router? -> Yes
# - Turbopack? -> Yes / No
npx create-next-app@latest my-sanity-app --typescript --tailwind --app

# 2. Quick Sanity CLI setup with exact project, dataset, template, TypeScript & output folder
# Flags & prompt equivalents:
# - `--project {_project_ID}` -> Targets an existing Sanity project ID (skips creating a new project)
# - `--dataset production` -> Uses `production` dataset (or `development`)
# - `--template clean` -> Starts with a minimal schema template (instead of a blog/e-commerce preset)
# - `--typescript` -> Generates TypeScript files (`.ts` / `.tsx`)
# - `--output-path {folder name}` -> Writes Studio/Sanity files into `{folder name}` (e.g., `studio` or `./`)
# - `cd {folder name}` -> Enters the created Sanity folder
npm create sanity@latest -- --project {_project_ID} --dataset production --template clean --typescript --output-path {folder name}
cd {folder name}

# 3. Install essential Sanity packages for Next.js + Portable Text + Images
# - `next-sanity`: Next.js client, App Router helpers, and embedded Studio support
# - `@sanity/image-url`: Builds transformed image URLs (width, height, format, crop)
# - `@portabletext/react`: Renders structured Portable Text JSON into React components
npm install next-sanity @sanity/image-url @portabletext/react
```

### **Environment Variables (`.env.local`)**

```env
NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2024-10-01
SANITY_REVALIDATE_SECRET=your_webhook_secret
```

> *Note: Never prefix private write tokens or webhook secrets with `NEXT_PUBLIC_`.*

---

## 3. 📐 **Schema Definitions (TypeScript)**

Schemas live in `sanity/schemaTypes/` and are defined with `defineType` and `defineField`.

### **Post Schema (`sanity/schemaTypes/post.ts`)**

```ts
import { defineField, defineType } from "sanity";

export const post = defineType({
  name: "post",
  title: "Post",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "author",
      title: "Author",
      type: "reference",
      to: [{ type: "author" }],
    }),
    defineField({
      name: "mainImage",
      title: "Main Image",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "publishedAt",
      title: "Published At",
      type: "datetime",
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "array",
      of: [{ type: "block" }, { type: "image" }],
    }),
  ],
});
```

### **Register Schemas (`sanity/schemaTypes/index.ts`)**

```ts
import { post } from "./post";
import { author } from "./author";

export const schemaTypes = [post, author];
```

### **Common Field Types**

| Type | Purpose | Type | Purpose |
| --- | --- | --- | --- |
| `string` | Single-line text | `slug` | URL-friendly identifier |
| `text` | Multi-line text | `image` / `file` | Media & file assets |
| `number` / `boolean` | Numbers / True-False | `reference` | Link to another document |
| `date` / `datetime` | Date & timestamps | `array` / `object` | Lists & nested structures |

---

## 4. 🔍 **GROQ Query Cheat Sheet**

| Goal | GROQ Query |
| --- | --- |
| **All documents of type** | `*[_type == "post"]` |
| **Select specific fields** | `*[_type == "post"]{ title, "slug": slug.current, publishedAt }` |
| **Single doc by slug** | `*[_type == "post" && slug.current == $slug][0]` |
| **Resolve single reference** | `*[_type == "post"]{ title, author->{ name, avatar } }` |
| **Resolve array references** | `*[_type == "post"]{ title, categories[]->{ title, slug } }` |
| **Sort & paginate** | `*[_type == "post"] | order(publishedAt desc)[0...10]` |
| **Count documents** | `count(*[_type == "post"])` |
| **Published docs only** | `*[_type == "post" && !defined(_id.startsWith("drafts."))]` |

---

## 5. 🔌 **Next.js Client & Data Fetching (TypeScript)**

### **Sanity Client (`lib/sanity/client.ts`)**

```ts
import { createClient } from "next-sanity";

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION!,
  useCdn: true, // Set to false for draft previews or instant updates
});
```

### **Fetch in App Router Server Component (`app/posts/[slug]/page.tsx`)**

```tsx
import { client } from "@/lib/sanity/client";

interface Post {
  title: string;
  body: any;
  author?: { name: string };
}

const postQuery = `*[_type == "post" && slug.current == $slug][0]{
  title, body, author->{ name }
}`;

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await client.fetch<Post>(postQuery, { slug });

  if (!post) return <p className="p-8 text-center">Post not found</p>;

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-4xl font-bold tracking-tight">{post.title}</h1>
      <p className="mt-2 text-sm text-gray-500">By {post.author?.name}</p>
    </article>
  );
}
```

---

## 6. 🖼️ **Images & Portable Text + Tailwind CSS**

### **Image URL Builder (`lib/sanity/image.ts`)**

```ts
import imageUrlBuilder from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";
import { client } from "./client";

const builder = imageUrlBuilder(client);
export const urlFor = (source: SanityImageSource) => builder.image(source);
```

* **Transformations:** `urlFor(image).width(800).height(450).format("webp").quality(80).url()`

### **Custom Portable Text with Tailwind (`components/PortableTextRenderer.tsx`)**

```tsx
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { urlFor } from "@/lib/sanity/image";

const components: PortableTextComponents = {
  block: {
    h2: ({ children }) => <h2 className="mt-8 mb-4 text-2xl font-bold">{children}</h2>,
    normal: ({ children }) => <p className="mb-4 leading-relaxed text-gray-700">{children}</p>,
  },
  marks: {
    link: ({ value, children }) => (
      <a href={value?.href} className="text-blue-600 underline hover:text-blue-800">
        {children}
      </a>
    ),
  },
  types: {
    image: ({ value }) => (
      <img
        src={urlFor(value).width(800).url()}
        alt={value.alt || ""}
        className="my-6 rounded-xl object-cover"
      />
    ),
  },
};

export function PortableTextRenderer({ value }: { value: any }) {
  return <PortableText value={value} components={components} />;
}
```

---

## 7. 🔄 **Caching & Webhook Revalidation**

* **Time-based ISR:** Add `export const revalidate = 60;` at the top of a Next.js page to refresh cached data every 60 seconds.
* **On-Demand Webhook (`app/api/revalidate/route.ts`):**

```ts
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const secret = request.headers.get("x-sanity-secret");
  if (secret !== process.env.SANITY_REVALIDATE_SECRET) {
    return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
  }

  revalidatePath("/posts");
  revalidatePath("/");
  return NextResponse.json({ revalidated: true, now: Date.now() });
}
```