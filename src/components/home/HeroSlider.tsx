"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, RefreshCcw, ShieldCheck, Truck } from "lucide-react";
import { formatGHS } from "@/lib/money";
import type { HeroSlide } from "@/server/services/merchandising";
import styles from "./HeroSlider.module.css";

const INTERVAL_MS = 6000;

/** Light full-width slider: one large product per slide on a podium, with a tab rail (home page). */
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
      aria-label="Featured products"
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
      style={{ "--count": count, "--interval": `${INTERVAL_MS}ms` } as React.CSSProperties}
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
                <p className={styles.price}>
                  From <b>{formatGHS(s.price)}</b>
                </p>
                <div className={styles.ctas}>
                  <Link href={s.href} className={styles.cta}>
                    {s.cta} <ArrowRight size={18} aria-hidden />
                  </Link>
                  <Link href="/swap" className={`${styles.cta} ${styles.ctaLine}`}>
                    <RefreshCcw size={16} aria-hidden /> Swap &amp; save
                  </Link>
                </div>
                <ul className={styles.trust}>
                  <li>
                    <ShieldCheck size={18} aria-hidden />
                    <span>
                      <b>100% genuine</b>Tested &amp; warrantied
                    </span>
                  </li>
                  <li>
                    <Truck size={18} aria-hidden />
                    <span>
                      <b>Fast delivery</b>Across Ghana
                    </span>
                  </li>
                </ul>
              </div>

              <div className={styles.stage}>
                <span className={styles.glow} aria-hidden />
                <span className={styles.podium} aria-hidden />
                <Link href={s.href} className={styles.product} tabIndex={-1}>
                  <Image
                    src={s.image.src}
                    alt={s.image.alt}
                    width={900}
                    height={900}
                    sizes="(max-width: 1100px) 80vw, 560px"
                    priority={i === 0}
                  />
                </Link>
                <span className={styles.badge}>
                  <small>{s.badge.top}</small>
                  <b data-long={s.badge.big.length > 5 || undefined}>{s.badge.big}</b>
                  {s.badge.bottom && <small>{s.badge.bottom}</small>}
                </span>
              </div>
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
              <button key={s.key} type="button" onClick={() => go(i)} aria-current={i === active} aria-label={`Show slide ${i + 1}: ${s.key}`}>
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
