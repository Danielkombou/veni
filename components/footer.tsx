"use client";

import { useEffect, useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle";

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
    <footer className="flex flex-col items-center gap-4 border-t border-border px-6 py-10 text-center text-sm text-muted-foreground">
      <p>&copy; {current} Veni. All rights reserved.</p>
      <ThemeToggle />
    </footer>
  );
}
