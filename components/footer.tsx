"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const FOOTER_LINKS = [
  { href: "/", label: "Product" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#who-its-for", label: "Who It's For" },
  { href: "/#vision", label: "Our Vision" },
  { href: "/#faq", label: "FAQ" },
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
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Image
              src="/images/veni-logo-green.png"
              alt=""
              width={223}
              height={172}
              className="block h-6 w-auto dark:hidden"
            />
            <Image
              src="/images/veni-logo-white.png"
              alt=""
              width={116}
              height={85}
              className="hidden h-6 w-auto rounded-sm dark:block"
            />
            <div>
              <span className="font-heading text-base font-bold tracking-tight text-foreground">
                Veni
              </span>
              <p className="text-xs text-muted-foreground">
                Event Operations Platform
              </p>
            </div>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {current} Veni. All rights reserved.</p>
          <p>Designed for event organisers worldwide.</p>
        </div>
      </div>
    </footer>
  );
}
