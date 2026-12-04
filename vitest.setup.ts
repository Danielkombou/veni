import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// jsdom implements no part of the CSS media query API. next-themes reads
// `prefers-color-scheme` on mount and subscribes to changes, so any test that
// renders the provider (directly, or through app/layout.tsx) needs one.
if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

// motion needs real browser APIs (IntersectionObserver, requestAnimationFrame
// timing) and starts elements at their `initial` style, so in jsdom a revealed
// card would stay at opacity 0 and every visibility assertion would fail. Tests
// care about content and behaviour, not animation, so `motion/react` renders
// plain elements here. Browser behaviour is covered by the Playwright pass in
// the PR description. A test that wants the real library can vi.unmock it.
vi.mock("motion/react", async () => {
  const React = await import("react");

  const MOTION_ONLY_PROPS = new Set([
    "initial",
    "animate",
    "exit",
    "variants",
    "transition",
    "whileHover",
    "whileTap",
    "whileFocus",
    "whileInView",
    "viewport",
    "custom",
    "layout",
    "layoutId",
    "onAnimationStart",
    "onAnimationComplete",
  ]);

  const components = new Map<string, unknown>();
  const m = new Proxy(
    {},
    {
      get(_target, tag: string) {
        if (!components.has(tag)) {
          components.set(
            tag,
            React.forwardRef<unknown, Record<string, unknown>>(
              function MotionStub({ children, ...props }, ref) {
                const domProps = Object.fromEntries(
                  Object.entries(props).filter(
                    ([key]) => !MOTION_ONLY_PROPS.has(key),
                  ),
                );
                return React.createElement(
                  tag,
                  { ...domProps, ref },
                  children as React.ReactNode,
                );
              },
            ),
          );
        }
        return components.get(tag);
      },
    },
  );

  const Passthrough = ({ children }: { children?: React.ReactNode }) =>
    React.createElement(React.Fragment, null, children);

  return {
    m,
    motion: m,
    AnimatePresence: Passthrough,
    LazyMotion: Passthrough,
    MotionConfig: Passthrough,
    domAnimation: {},
    useReducedMotion: () => false,
  };
});
