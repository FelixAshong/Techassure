"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./Home.module.css";

/** Prev/next arrows for a swipe rail elsewhere on the page, found by its id. */
export function RailNav({ target, label }: { target: string; label: string }) {
  const scroll = (dir: 1 | -1) => {
    const rail = document.getElementById(target);
    rail?.scrollBy({ left: dir * rail.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <div className={styles.railNav}>
      <button type="button" aria-label={`Previous ${label}`} aria-controls={target} onClick={() => scroll(-1)}>
        <ChevronLeft size={20} aria-hidden />
      </button>
      <button type="button" aria-label={`Next ${label}`} aria-controls={target} onClick={() => scroll(1)}>
        <ChevronRight size={20} aria-hidden />
      </button>
    </div>
  );
}
