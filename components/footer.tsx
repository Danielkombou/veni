"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle";

const LINK_COLUMNS = [
  {
    heading: "Product",
    links: [
      { href: "/#how-it-works", label: "How It Works" },
      { href: "/#who-its-for", label: "Who It's For" },
      { href: "/#pricing", label: "Pricing" },
      { href: "/#faq", label: "FAQ" },
    ],
  },
  {
    heading: "Get started",
    links: [
      { href: "/generate", label: "Generate certificates" },
      { href: "/sign-in", label: "Sign in" },
      { href: "/sign-up", label: "Create an account" },
    ],
  },
] as const;

export function Footer({ year }: { year: number }) {
  const [current, setCurrent] = useState(year);

  // The server renders the year it saw at build time. The first client render
  // uses that same prop so hydration matches, then this corrects it if the
  // build is old enough that the year has rolled over since.
  useEffect(() => {
    const now = new Date().getFullYear();
    if (now !== year) {
      setCurrent(now);
    }
  }, [year]);

  return (
    <footer className="border-t border-border bg-background px-4 py-12 sm:px-6 lg:px-12">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[minmax(0,1.6fr)_repeat(2,minmax(0,1fr))]">
        <div className="max-w-sm">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5"
            aria-label="Veni home"
          >
            <Image
              src="/images/veni-logo-green.svg"
              alt=""
              width={223}
              height={172}
              className="block h-7 w-auto dark:hidden"
            />
            <Image
              src="/images/veni-logo-white.svg"
              alt=""
              width={223}
              height={172}
              className="hidden h-7 w-auto dark:block"
            />
            <span className="font-heading text-xl font-bold tracking-tight text-foreground">
              Veni
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Bulk certificate generation for training academies, conferences and
            community programs. Everything runs in your browser.
          </p>
        </div>

        {LINK_COLUMNS.map((column) => (
          <nav key={column.heading} aria-label={column.heading}>
            <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-foreground">
              {column.heading}
            </h2>
            <ul className="mt-4 space-y-3">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mx-auto mt-12 flex max-w-6xl flex-col gap-4 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>&copy; {current} Veni. All rights reserved.</p>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-widest">
            Theme
          </span>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
