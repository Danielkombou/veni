"use client";

import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * App-wide motion setup.
 *
 * - `reducedMotion="user"` follows the visitor's OS setting: transforms and
 *   layout animation are switched off, so people who asked for less motion get
 *   gentle fades only.
 * - `LazyMotion` with `domAnimation` keeps the bundle small. Components use the
 *   lightweight `m` element and share this one feature set. `strict` makes a
 *   stray full `motion.div` fail loudly instead of quietly adding the bundle.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}
