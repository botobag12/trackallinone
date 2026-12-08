"use client";

import { useEffect, useState } from "react";

/**
 * Thin reading-progress bar fixed to the very top of the viewport.
 * Burgundy-to-terracotta gradient; width follows scroll progress
 * through the page. Renders at width 0 on first paint and only
 * updates inside useEffect, so there is no layout shift or
 * hydration mismatch.
 */
export default function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      const value = total > 0 ? doc.scrollTop / total : 0;
      setProgress(Math.min(1, Math.max(0, value)));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 60,
        height: 3,
        width: `${progress * 100}%`,
        background: "linear-gradient(90deg, #7a1717, #a65d45)",
        pointerEvents: "none",
      }}
    />
  );
}
