"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import type { ProductCardDTO } from "@/lib/types";
import styles from "./Home.module.css";

type Tab = { label: string; items: ProductCardDTO[]; more?: { label: string; href: string } };

/** "Our Trending Products" with New / Best Selling / UK used tabs (design 05). */
export function TrendingTabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const visible = tabs.filter((t) => t.items.length);
  if (!visible.length) return null;

  return (
    <section className={styles.sec} aria-labelledby={`${id}-h`}>
      <div className={`${styles.head} ${styles.headTabs}`}>
        <h2 id={`${id}-h`}>Our Trending Products</h2>
        <div className={styles.tabs} role="tablist" aria-label="Trending products">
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
        <Link href="/shop?sort=newest">
          View All <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
      {visible.map((t, i) => (
        <div
          key={t.label}
          id={`${id}-p${i}`}
          role="tabpanel"
          aria-labelledby={`${id}-t${i}`}
          hidden={i !== active}
          className={styles.grid}
        >
          {t.items.slice(0, t.more ? 5 : 6).map((p) => (
            <ProductCard key={p.id} product={p} variant="tile" />
          ))}
          {t.more && (
            <Link href={t.more.href} className={styles.seeAll}>
              <span>
                <ArrowRight size={28} aria-hidden />
              </span>
              {t.more.label}
            </Link>
          )}
        </div>
      ))}
    </section>
  );
}
