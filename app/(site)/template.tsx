"use client";

import { m } from "motion/react";
import { type ReactNode, useEffect } from "react";

// Next remounts a template on every navigation. The first load renders at full
// opacity (so the server HTML is never hidden and hydration matches); later
// navigations in the same session fade the new page in. Opacity only: a
// transform here would turn the wrapper into a containing block for sticky and
// fixed descendants.
let hasNavigated = false;

export default function SiteTemplate({ children }: { children: ReactNode }) {
  const fadeIn = hasNavigated;

  useEffect(() => {
    hasNavigated = true;
  }, []);

  return (
    <m.div
      className="flex flex-1 flex-col"
      initial={fadeIn ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {children}
    </m.div>
  );
}
