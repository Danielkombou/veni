/**
 * Enter and exit motion for the generator's step cards. Spread it onto an
 * `m.section` that sits inside an `AnimatePresence`. Opacity and a small
 * vertical move only, 0.35s, so nothing jumps.
 */
export const STEP_MOTION = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8, transition: { duration: 0.25 } },
  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
} as const;
