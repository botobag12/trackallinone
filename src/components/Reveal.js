"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

// useLayoutEffect warns when rendered on the server; the
// isomorphic pattern keeps the component SSR-safe.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

// One observer shared by all Reveal instances (the homepage has
// dozens); each element registers its reveal callback once.
let sharedObserver = null;
const revealCallbacks = new Map();

function observeReveal(element, callback) {
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const reveal = revealCallbacks.get(entry.target);
          revealCallbacks.delete(entry.target);
          sharedObserver.unobserve(entry.target);
          reveal?.();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
  }
  revealCallbacks.set(element, callback);
  sharedObserver.observe(element);
  return () => {
    revealCallbacks.delete(element);
    sharedObserver?.unobserve(element);
  };
}

/**
 * Reveal — scroll-reveal wrapper (homepage only).
 *
 * Wraps children and fades them in with a slight rise the first
 * time they enter the viewport, using one shared
 * IntersectionObserver for every instance on the page. Once
 * revealed, content stays visible — it is never
 * hidden again when scrolled out of view. Because the observer
 * fires on entry in either scroll direction, sections the user has
 * not seen yet animate in whether they scroll down to them or back
 * up to them.
 *
 * Props:
 * - delay (ms): stagger delay before the transition starts.
 *   Keep it small and capped by the caller (<= ~500ms per group).
 * - variant: "up" (fade + 20px rise, default) or "fade" (opacity only).
 * - as: element type for the wrapper, default "div".
 * - className: passed through to the wrapper (e.g. "flex-1",
 *   "h-full" when the wrapper is a grid/flex item).
 *
 * Safety:
 * - The hidden state is scoped under `html.js-reveal`, a class
 *   this component adds on mount. Without JavaScript the class is
 *   never added and content is always visible — nothing can get
 *   stuck invisible.
 * - `prefers-reduced-motion: reduce` shows content immediately
 *   with no animation (also enforced in globals.css).
 * - Only opacity + transform are animated, so elements keep their
 *   normal space while hidden — no layout shift.
 */
export default function Reveal({
  children,
  delay = 0,
  variant = "up",
  as: Tag = "div",
  className = "",
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    document.documentElement.classList.add("js-reveal");

    // Reduced motion: show immediately, no animation.
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    return observeReveal(el, () => setVisible(true));
  }, []);

  const style =
    delay > 0 ? { "--reveal-delay": `${delay}ms` } : undefined;

  const classes = [
    "reveal",
    variant === "fade" ? "reveal--fade" : "",
    visible ? "is-visible" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag ref={ref} style={style} className={classes}>
      {children}
    </Tag>
  );
}
