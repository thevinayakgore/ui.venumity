"use client";
import Link from "next/link";
import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Sun,
  Moon,
  Github,
  Twitter,
  Linkedin,
  ArrowDownLeft,
  MessageCircle,
} from "lucide-react";
import { Button } from "../../actions/button";

const brandName = "Venumity UI";

const data = () => ({
  navigation: {
    product: [
      { name: "Features", href: "#features" },
      { name: "Pricing", href: "#pricing" },
      { name: "Integrations", href: "#integrations" },
      { name: "Roadmap", href: "#roadmap" },
    ],
    company: [
      { name: "About", href: "/about" },
      { name: "Blog", href: "/blog" },
      { name: "Careers", href: "/careers" },
      { name: "Contact", href: "/contact" },
    ],
    resources: [
      { name: "Documentation", href: "/docs" },
      { name: "API Reference", href: "/api" },
      { name: "Community", href: "/community" },
      { name: "Status", href: "/status" },
    ],
    legal: [
      { name: "Privacy", href: "/privacy" },
      { name: "Terms", href: "/terms" },
      { name: "Cookie Policy", href: "/cookies" },
    ],
  },
  socialLinks: [
    { icon: Twitter, label: "Twitter", href: "#" },
    { icon: Github, label: "GitHub", href: "#" },
    { icon: MessageCircle, label: "Discord", href: "#" },
    { icon: Linkedin, label: "LinkedIn", href: "#" },
  ],
  bottomLinks: [
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
    { href: "/cookies", label: "Cookie Policy" },
  ],
});

export default function StandardFooter() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTimeout(() => setMounted(true), 0);
  }, []);

  const currentYear = new Date().getFullYear();

  if (!mounted) return null;

  return (
    <>
      <footer className="relative flex flex-col mt-auto overflow-auto bg-linear-to-t from-primary/20 via-transparent w-full h-full">
        <div className="absolute top-0 left-0 animate-energy-flow h-px w-full bg-linear-to-r from-transparent via-primary to-transparent" />
        {/* Top Section */}
        <div className="grid grid-cols-1 gap-12 py-12 md:grid-cols-2 lg:grid-cols-5 p-6 md:p-10 w-full h-full">
          {/* Company Info */}
          <div className="space-y-6 lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/brand-logo.webp"
                alt="Logo"
                width={500}
                height={500}
                className="object-cover size-10 rounded-md"
              />
              <span className="flex items-center text-3xl font-bold">
                <span>Venu</span>
                <span className="text-primary mr-2">mity</span> UI
              </span>
            </Link>
            <p className="text-sm text-foreground/50 max-w-md">
              Building innovative solutions for modern businesses. Fast,
              reliable, and scalable.
            </p>
            <div className="flex items-center gap-2">
              <div className="flex gap-2">
                {data().socialLinks.map(({ icon: Icon, label, href }) => (
                  <Button
                    key={label}
                    size="icon"
                    variant="outline"
                    asChild
                    className="hover:bg-primary dark:hover:bg-primary border-foreground/15! hover:border-primary! cursor-pointer shadow-none transition-all duration-500 hover:scale-110 hover:-rotate-12 hover:text-white hover:shadow-md rounded-sm"
                  >
                    <Link href={href}>
                      <Icon className="size-4" />
                    </Link>
                  </Button>
                ))}
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="hover:bg-primary dark:hover:bg-primary border-foreground/15! hover:border-primary! cursor-pointer shadow-none transition-all duration-1000 hover:scale-110 hover:-rotate-12 hover:text-white hover:shadow-md rounded-sm"
              >
                {theme === "dark" ? (
                  <Sun className="size-4" />
                ) : (
                  <Moon className="size-4" />
                )}
                <span className="sr-only">Toggle theme</span>
              </Button>
            </div>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="w-full max-w-md space-y-3"
            >
              <label htmlFor="email" className="block text-sm font-medium">
                Subscribe to newsletter
              </label>
              <div className="relative w-full">
                <Input
                  type="email"
                  id="email"
                  placeholder="Enter your email"
                  className="h-12 w-full"
                  required
                />
                <Button
                  shimmer
                  type="submit"
                  animation="ripple"
                  className="absolute top-1.5 right-1.5 text-white transition-all duration-1000 hover:px-10 rounded-sm"
                >
                  Subscribe
                </Button>
              </div>
              <p className="text-foreground/50 text-xs">
                Get the latest updates, tutorials, and exclusive offers.
              </p>
            </form>
            <h1 className="from-muted-foreground/15 bg-linear-to-b bg-clip-text text-5xl font-extrabold text-transparent lg:text-7xl">
              Developer
            </h1>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-3 grid grid-cols-2 gap-5 w-full">
            {(["product", "company", "resources", "legal"] as const).map(
              (section) => (
                <div key={section} className="w-full">
                  <h3 className="border-primary mb-3 -ml-3 border-l-2 pl-3 text-sm font-semibold tracking-wider uppercase">
                    {section.charAt(0).toUpperCase() + section.slice(1)}
                  </h3>
                  <ul className="space-y-1">
                    {data().navigation[section].map((item) => (
                      <li key={item.name}>
                        <Link
                          href={item.href}
                          className="group text-sm text-foreground/50 hover:text-foreground decoration-primary -ml-6 inline-flex items-center gap-2 underline-offset-8 transition-all duration-500 hover:pl-5 hover:underline"
                        >
                          <ArrowDownLeft className="size-5 text-primary rotate-225 opacity-0 transition-all duration-500 group-hover:scale-120 group-hover:opacity-100 sm:group-hover:rotate-225 md:rotate-0" />
                          {item.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ),
            )}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="relative text-foreground/50 flex flex-col items-center justify-between m-auto gap-4 p-4 md:p-6 md:px-10 text-xs md:flex-row md:text-sm w-full">
          <div className="absolute top-0 left-0 animate-rotate-3d h-px w-full bg-linear-to-r from-transparent via-primary to-transparent" />
          <span>
            &copy; {currentYear} {brandName} | All rights reserved
          </span>
          <div className="flex items-center gap-4">
            {data().bottomLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="hover:text-foreground transition-all duration-500"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </footer>

      {/* Animations -> Add this code in globals.css page */}
      <style jsx>{`
        /* ===== Animation Presets ===== */
        .animate-rotate-3d {
          animation: rotate3d 8s linear infinite;
        }

        .animate-energy-flow {
          animation: energy-flow 4s linear infinite;
          background-size: 200% 100%;
        }

        /* ===== Keyframes ===== */
        @keyframes rotate3d {
          0% {
            transform: rotateY(0);
          }
          100% {
            transform: rotateY(360deg);
          }
        }

        @keyframes energy-flow {
          0% {
            background-position: -100% 0;
          }
          100% {
            background-position: 100% 0;
          }
        }
      `}</style>
    </>
  );
}
