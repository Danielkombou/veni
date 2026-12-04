"use client";

import { m } from "motion/react";
import type { ReactNode } from "react";

/**
 * Wraps a button or link with a small scale on hover and press. The wrapper is
 * the element that scales, so pass layout classes such as `w-full` to it.
 */
export function Press({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <m.div
      className={className}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
    >
      {children}
    </m.div>
  );
}
