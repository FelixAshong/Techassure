"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import styles from "./Home.module.css";

/**
 * The moving frame around the brand logo rows, with a pause button: anything that moves on its
 * own for more than 5 seconds needs one (WCAG 2.2.2). Hover still pauses it too; with reduced
 * motion the rows stand still and the button is hidden (Home.module.css).
 */
export function MarqueeFrame({ children }: { children: React.ReactNode }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className={styles.brandsWrap}>
      <div className={styles.brands} data-paused={paused || undefined}>
        {children}
      </div>
      <button type="button" className={styles.marqueePause} onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play brand logos" : "Pause brand logos"}>
        {paused ? <Play size={12} fill="currentColor" aria-hidden /> : <Pause size={12} fill="currentColor" aria-hidden />}
      </button>
    </div>
  );
}
