"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import type { ProductCardDTO } from "@/lib/types";
import styles from "./Home.module.css";

type Tab = { label: string; items: ProductCardDTO[]; more?: { label: string; href: string } };

/** "Our Trending Products" (design 03 Swipe Rail): segmented tabs, View All top right,
    and a horizontal scroll-snap rail of flyer cards with prev/next arrows. */
export function TrendingTabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const rails = useRef<(HTMLDivElement | null)[]>([]);
  const visible = tabs.filter((t) => t.items.length);
  if (!visible.length) return null;

  const scroll = (dir: 1 | -1) => {
    const rail = rails.current[active];
    rail?.scrollBy({ left: dir * rail.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section className={styles.sec} aria-labelledby={`${id}-h`}>
      <div className={styles.railHead}>
        <h2 id={`${id}-h`}>Our Trending Products</h2>
        <div className={styles.seg} role="tablist" aria-label="Trending products">
          {visible.map((t, i) => (
            <button
              key={t.label}
              type="button"
              role="tab"
              id={`${id}-t${i}`}
              aria-selected={i === active}
              aria-controls={`${id}-p${i}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={(e) => {
                const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                if (!d) return;
                const next = (i + d + visible.length) % visible.length;
                setActive(next);
                document.getElementById(`${id}-t${next}`)?.focus();
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <Link href={visible[active]?.more?.href ?? "/shop?sort=newest"} className={styles.viewAll}>
          View All <ArrowRight size={16} aria-hidden />
        </Link>
        <div className={styles.railNav}>
          <button type="button" aria-label="Previous products" onClick={() => scroll(-1)}>
            <ChevronLeft size={20} aria-hidden />
          </button>
          <button type="button" aria-label="Next products" onClick={() => scroll(1)}>
            <ChevronRight size={20} aria-hidden />
          </button>
        </div>
      </div>
      {visible.map((t, i) => (
        <div
          key={t.label}
          ref={(el) => {
            rails.current[i] = el;
          }}
          id={`${id}-p${i}`}
          role="tabpanel"
          aria-labelledby={`${id}-t${i}`}
          hidden={i !== active}
          className={styles.rail}
        >
          {t.items.map((p) => (
            <ProductCard key={p.id} product={p} variant="tile" />
          ))}
        </div>
      ))}
    </section>
  );
}
