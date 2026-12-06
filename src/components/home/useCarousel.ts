"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Shared slider behaviour for the home page carousels: autoplay that pauses on hover, focus,
 * reduced motion and phones, arrow keys, and swipe. Spread `rootProps` on the carousel element.
 * Autoplay stops for good once the shopper moves the slider themselves (Baymard, Smashing), and
 * `togglePlay` backs a visible pause button (WCAG 2.2.2 for anything that moves over 5 seconds).
 */
export function useCarousel(count: number, intervalMs = 6000) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [stopped, setStopped] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);

  const step = useCallback((n: number) => setActive(((n % count) + count) % count), [count]);
  /** A move the shopper made: from here on the slides only change when they say so. */
  const go = useCallback(
    (n: number) => {
      setStopped(true);
      step(n);
    },
    [step],
  );

  useEffect(() => {
    // No autoplay with reduced motion, nor on phones (NN/g and Baymard advise against auto-advancing
    // carousels on small screens): there the slides change only when swiped or a dot is tapped.
    const mq = window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 640px)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (stopped || paused || reduced || count < 2) return;
    const t = setTimeout(() => step(active + 1), intervalMs);
    return () => clearTimeout(t);
  }, [active, stopped, paused, reduced, count, step, intervalMs]);

  const rootProps = {
    ref,
    onPointerEnter: () => setPaused(true),
    onPointerLeave: () => setPaused(false),
    onFocus: () => setPaused(true),
    onBlur: (e: React.FocusEvent) => {
      if (!ref.current?.contains(e.relatedTarget as Node)) setPaused(false);
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(active - 1);
      if (e.key === "ArrowRight") go(active + 1);
    },
    onTouchStart: (e: React.TouchEvent) => {
      touchX.current = e.touches[0].clientX;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchX.current === null) return;
      const dx = e.changedTouches[0].clientX - touchX.current;
      if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
      touchX.current = null;
    },
  };

  /** Whether autoplay applies here at all (not on phones, with reduced motion or one slide). */
  const canPlay = !reduced && count > 1;
  const playing = canPlay && !stopped;
  return {
    active,
    go,
    rootProps: { ...rootProps, "aria-live": playing ? ("off" as const) : ("polite" as const) },
    canPlay,
    playing,
    togglePlay: () => setStopped((s) => !s),
  };
}
