"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ChevronLeft, ChevronRight, RefreshCcw, ShieldCheck } from "lucide-react";
import type { HeroSlide } from "@/server/services/merchandising";
import styles from "./HeroSlider.module.css";

const INTERVAL_MS = 6000;
/** Stage position for each product image, in the order the slide lists them. */
const POSITIONS = { spread: ["lap", "pad", "ph", "pods"], trio: ["l", "r", "c"] } as const;

/** Full-width product slider with a tab rail along the bottom (home page, design 02). */
export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const count = slides.length;

  const go = useCallback((n: number) => setActive(((n % count) + count) % count), [count]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (paused || reduced || count < 2) return;
    const t = setTimeout(() => go(active + 1), INTERVAL_MS);
    return () => clearTimeout(t);
  }, [active, paused, reduced, count, go]);

  if (!count) return null;

  return (
    <section
      ref={rootRef}
      className={styles.hero}
      aria-roledescription="carousel"
      aria-label="Featured offers"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget as Node)) setPaused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(active - 1);
        if (e.key === "ArrowRight") go(active + 1);
      }}
      data-paused={paused || reduced || undefined}
    >
      <div className={styles.slides}>
        {slides.map((s, i) => (
          <article
            key={s.key}
            className={styles.slide}
            data-active={i === active || undefined}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}: ${s.key}`}
            aria-hidden={i !== active}
            inert={i !== active}
          >
            <div className={`container ${styles.inner}`}>
              <div className={styles.copy}>
                <span className={styles.kicker}>{s.kicker}</span>
                {i === 0 ? (
                  <h1 className={styles.title}>
                    {s.title} <em>{s.accent}</em>
                  </h1>
                ) : (
                  <h2 className={styles.title}>
                    {s.title} <em>{s.accent}</em>
                  </h2>
                )}
                <p className={styles.text}>{s.text}</p>
                <Link href={s.href} className={styles.cta}>
                  {s.cta} <ArrowRight size={18} aria-hidden />
                </Link>
                <ul className={styles.pills}>
                  <li>
                    <i>
                      <ShieldCheck size={15} aria-hidden />
                    </i>
                    Tested devices
                  </li>
                  <li>
                    <i>
                      <Check size={15} aria-hidden />
                    </i>
                    Genuine brands
                  </li>
                  <li>
                    <i>
                      <RefreshCcw size={15} aria-hidden />
                    </i>
                    Swap your old phone
                  </li>
                </ul>
              </div>
              <div className={styles.stage}>
                {s.images.map((img, k) => (
                  <Image
                    key={img.src + k}
                    src={img.src}
                    alt={k === s.images.length - 1 || s.layout === "spread" ? img.alt : ""}
                    width={640}
                    height={640}
                    sizes="(max-width: 1100px) 50vw, 420px"
                    priority={i === 0}
                    className={styles[POSITIONS[s.layout][k] ?? "c"]}
                  />
                ))}
              </div>
              <span className={styles.note} aria-hidden>
                {s.note} ↙
              </span>
            </div>
          </article>
        ))}
      </div>

      {count > 1 && (
        <div className={`container ${styles.controls}`}>
          <div className={styles.arrows}>
            <button type="button" onClick={() => go(active - 1)} aria-label="Previous slide">
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={() => go(active + 1)} aria-label="Next slide">
              <ChevronRight size={18} />
            </button>
          </div>
          <div className={styles.rail} role="group" aria-label="Choose a slide">
            {slides.map((s, i) => (
              <button
                key={s.key}
                type="button"
                onClick={() => go(i)}
                aria-current={i === active}
                aria-label={`Show slide ${i + 1}: ${s.key}`}
                style={{ "--interval": `${INTERVAL_MS}ms` } as React.CSSProperties}
              >
                <b>0{i + 1}</b>
                <span>
                  {s.key}
                  <small>{s.kicker}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
