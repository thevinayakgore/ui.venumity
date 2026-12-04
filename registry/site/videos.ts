// registry/site/videos.ts
export interface VideoProps {
  id: string;
  date: string;
  title: string;
  description: string;
  thumbnail?: string;
}

export const VIDEOS: VideoProps[] = [
  {
    id: "5eYQwEv5fpk",
    title:
      "🔥 Build this Footer for Next.js project using Tailwind CSS ⚡️ | #webdesign #coding #footer",
    description:
      "Let’s build a stunning, ready-to-use Footer for your React / Next.js 16 projects with clean, responsive, and developer-friendly code !",
    date: "2025-01-15",
  },
  {
    id: "nz_4wrytljc",
    title:
      "🔥 Developer Portfolio - Ready to use for your Project ! | Next.Js 15 | #readytouse #ui #gumroad",
    description:
      "Modern Developer Portfolio - Next.Js Template | Framer Motion | Dark mode | Typescript. Grab it now on my Gumroad !",
    date: "2025-02-01",
  },
  {
    id: "Irbh9fLByIE",
    title:
      "🚀 FingSprint Part - 1 | Next.js 15 + TypeScript | Typing Speed Test App बनवूया !",
    description:
      "👋 Welcome to Part 1 of building FingSprint – a  Typing Speed Test App with real-time metrics (WPM, accuracy & progress tracking) ! 💻🔥",
    date: "2025-02-20",
  },
  {
    id: "QfsW8EHxX-Q",
    title:
      "🚀 FingSprint Part - 2 | Next.js 15 + TypeScript | Typing Speed Test App बनवूया !",
    description:
      "📂 GitHub Repo (Source Code) - https://github.com/thevinayakgore/FingSprint",
    date: "2025-03-05",
  },
];