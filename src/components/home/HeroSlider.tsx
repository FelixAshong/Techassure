"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { formatGHS } from "@/lib/money";
import type { HeroSlide, HomePageData } from "@/server/services/merchandising";
import styles from "./HeroSlider.module.css";

const INTERVAL_MS = 6000;

/**
 * Home page hero (design 02 "Slider + Side Promos"): a light product slider with two
 * always-visible promo tiles beside it, Swap & Sell and tested UK used iPhones.
 * The Swap & Sell text comes from Admin → Settings → Home promo card, so staff can change it.
 */
export function HeroSlider({ slides, offers }: { slides: HeroSlide[]; offers: HomePageData["offers"] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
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

  const swap = offers.swap;
  const hasSide = Boolean(swap || offers.ukUsedFrom);
  if (!count && !hasSide) return null;

  return (
    <section className={`container ${styles.hero}`} data-side={hasSide || undefined}>
      {count > 0 && (
        <div
          ref={rootRef}
          className={styles.slider}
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
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
            touchX.current = null;
          }}
        >
          {slides.map((s, i) => (
            <article
              key={s.key}
              className={styles.slide}
              data-active={i === active || undefined}
              data-wide={s.wide || undefined}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}: ${s.key}`}
              aria-hidden={i !== active}
              inert={i !== active}
            >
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
                <p className={styles.price}>
                  From {s.was && <s>{formatGHS(s.was)}</s>} <b>{formatGHS(s.price)}</b>
                </p>
                <Link href={s.href} className={styles.cta}>
                  {s.cta} <ArrowRight size={18} aria-hidden />
                </Link>
              </div>
              <Link href={s.href} className={styles.product} tabIndex={-1}>
                <Image src={s.image.src} alt={s.image.alt} width={800} height={800} sizes="(max-width: 760px) 70vw, 420px" priority={i === 0} />
              </Link>
              {s.off > 0 && <span className={styles.off}>-{s.off}%</span>}
            </article>
          ))}

          {count > 1 && (
            <>
              <button type="button" className={`${styles.arrow} ${styles.prev}`} onClick={() => go(active - 1)} aria-label="Previous slide">
                <ChevronLeft size={28} strokeWidth={2.5} />
              </button>
              <button type="button" className={`${styles.arrow} ${styles.next}`} onClick={() => go(active + 1)} aria-label="Next slide">
                <ChevronRight size={28} strokeWidth={2.5} />
              </button>
              <div className={styles.dots} role="group" aria-label="Choose a slide">
                {slides.map((s, i) => (
                  <button key={s.key} type="button" onClick={() => go(i)} aria-current={i === active} aria-label={`Show slide ${i + 1}: ${s.key}`} />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {hasSide && (
        <div className={styles.side}>
          {swap && (
            <Link href={swap.href} className={`${styles.tile} ${styles.swap}`}>
              <small>
                {swap.title} {swap.highlight}
              </small>
              <b>{swap.text}</b>
              <em>
                {swap.ctaLabel} <ArrowRight size={14} aria-hidden />
              </em>
              {offers.swapImage && <Image src={offers.swapImage.src} alt="" width={260} height={260} />}
            </Link>
          )}
          {offers.ukUsedFrom && (
            <Link href="/shop?condition=uk-used" className={`${styles.tile} ${styles.used}`}>
              <small>Tested UK used</small>
              <b>iPhones from {formatGHS(offers.ukUsedFrom)}</b>
              <em>
                Shop UK used <ArrowRight size={14} aria-hidden />
              </em>
              {offers.ukUsedImage && <Image src={offers.ukUsedImage.src} alt="" width={260} height={260} />}
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
