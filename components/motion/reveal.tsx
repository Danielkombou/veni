"use client";

import { m } from "motion/react";
import type { ReactNode } from "react";

/** Gentle ease-out, in the 0.3 to 0.6s range. */
const EASE = [0.22, 1, 0.36, 1] as const;
const DURATION = 0.5;
const REVEAL_OFFSET = 16;

const VIEWPORT = { once: true, amount: 0.2 } as const;

const TAGS = {
  div: m.div,
  section: m.section,
  ul: m.ul,
  ol: m.ol,
  li: m.li,
} as const;

type Tag = keyof typeof TAGS;

type BaseProps = {
  children: ReactNode;
  className?: string;
  as?: Tag;
};

/**
 * Fades and slides its content up once when it scrolls into view. Only opacity
 * and transform animate, so the page never shifts. Use `immediate` for content
 * that is on screen at load (the hero) so it enters on mount instead.
 */
export function Reveal({
  children,
  className,
  as = "div",
  delay = 0,
  immediate = false,
}: BaseProps & { delay?: number; immediate?: boolean }) {
  const Component = TAGS[as] as typeof m.div;
  const target = { opacity: 1, y: 0 };
  // The hero is never fully hidden before hydration: on a slow connection the
  // headline stays readable instead of waiting for JavaScript.
  const from = {
    opacity: immediate ? 0.35 : 0,
    y: immediate ? REVEAL_OFFSET - 2 : REVEAL_OFFSET,
  };

  return (
    <Component
      className={className}
      initial={from}
      {...(immediate
        ? { animate: target }
        : { whileInView: target, viewport: VIEWPORT })}
      transition={{ duration: DURATION, ease: EASE, delay }}
    >
      {children}
    </Component>
  );
}

const GROUP_VARIANTS = (stagger: number, delay: number) => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const ITEM_VARIANTS = {
  hidden: { opacity: 0, y: REVEAL_OFFSET },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION, ease: EASE },
  },
};

/** A container whose `RevealItem` children enter one after another, once. */
export function RevealGroup({
  children,
  className,
  as = "div",
  stagger = 0.08,
  delay = 0,
}: BaseProps & { stagger?: number; delay?: number }) {
  const Component = TAGS[as] as typeof m.div;

  return (
    <Component
      className={className}
      variants={GROUP_VARIANTS(stagger, delay)}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
    >
      {children}
    </Component>
  );
}

/**
 * One child of a `RevealGroup`. With `hover` it also lifts slightly under the
 * pointer, which suits cards.
 */
export function RevealItem({
  children,
  className,
  as = "div",
  hover = false,
}: BaseProps & { hover?: boolean }) {
  const Component = TAGS[as] as typeof m.div;

  return (
    <Component
      className={className}
      variants={ITEM_VARIANTS}
      {...(hover
        ? { whileHover: { y: -4, transition: { duration: 0.2, ease: EASE } } }
        : {})}
    >
      {children}
    </Component>
  );
}
