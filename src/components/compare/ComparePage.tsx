"use client";

import { useEffect, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Heart, Home, ShoppingCart, Star, X } from "lucide-react";
import { api } from "@/features/api";
import { useCompare } from "@/features/compare/store";
import { useHydrated } from "@/features/hydration";
import { useProductActions } from "@/features/product-actions";
import { formatGHS } from "@/lib/money";
import { toCard } from "@/lib/product";
import { CONDITIONS, type Product, type ProductCardDTO } from "@/lib/types";
import styles from "./ComparePage.module.css";

type Entry = { product: Product; card: ProductCardDTO };

function Stars({ rating, reviews }: { rating: number; reviews: number }) {
  if (!rating) return <span>—</span>;
  return (
    <div className={styles.stars} aria-label={`Rated ${rating} out of 5`}>
      <span className={styles.starRow} aria-hidden>
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} size={20} fill={i < Math.round(rating) ? "#EBC80C" : "none"} color="#EBC80C" />
        ))}
      </span>
      <span className={styles.reviewCount}>({reviews.toLocaleString("en-GH")})</span>
    </div>
  );
}

function ProductHeader({ entry }: { entry: Entry }) {
  const { card } = entry;
  const actions = useProductActions(card);
  const remove = useCompare((s) => s.remove);
  return (
    <div className={styles.product} role="cell">
      <button type="button" className={styles.remove} onClick={() => remove(card.slug)} aria-label={`Remove ${card.title} from comparison`}>
        <X size={14} strokeWidth={2.5} />
      </button>
      <Link href={`/product/${card.slug}`} className={styles.imageWrap}>
        <Image src={card.image} alt="" width={272} height={272} className={styles.image} />
      </Link>
      <p className={styles.title}>{card.title}</p>
      <div className={styles.actions}>
        <button
          type="button"
          className={card.inStock ? styles.addToCart : styles.addToCartDisabled}
          disabled={!card.inStock}
          onClick={() => actions.addToCart()}
        >
          Add to cart
          <ShoppingCart size={20} strokeWidth={1.75} aria-hidden />
        </button>
        <button
          type="button"
          className={card.inStock ? styles.wishlist : styles.wishlistMuted}
          aria-label={actions.inWishlist ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={actions.inWishlist}
          onClick={actions.toggleWishlist}
        >
          <Heart size={24} strokeWidth={1.5} color="#FA8232" fill={actions.inWishlist ? "#FA8232" : "none"} />
        </button>
      </div>
    </div>
  );
}

export function ComparePage() {
  const hydrated = useHydrated();
  const slugs = useCompare((s) => s.slugs);
  const removeSlug = useCompare((s) => s.remove);
  const [loaded, setLoaded] = useState<Record<string, Product>>({});

  useEffect(() => {
    if (!hydrated) return;
    let live = true;
    for (const slug of slugs) {
      if (loaded[slug]) continue;
      api<Product>(`/products/${slug}`)
        .then((p) => live && setLoaded((m) => ({ ...m, [slug]: p })))
        .catch(() => live && removeSlug(slug)); // product no longer exists
    }
    return () => {
      live = false;
    };
  }, [hydrated, slugs, loaded, removeSlug]);

  const entries: Entry[] = slugs.flatMap((s) => (loaded[s] ? [{ product: loaded[s], card: toCard(loaded[s]) }] : []));
  const specKeys = [...new Set(entries.flatMap((e) => Object.keys(e.product.specs)))];
  const cols = entries.length;

  const rows: { label: string; render: (e: Entry) => React.ReactNode; className?: string }[] = [
    { label: "Customer feedback", render: (e) => <Stars rating={e.product.rating} reviews={e.product.reviewCount} /> },
    { label: "Price from", render: (e) => formatGHS(e.card.price), className: styles.price },
    { label: "Condition", render: (e) => CONDITIONS[e.product.condition] },
    { label: "Brand", render: (e) => e.product.brand },
    { label: "Options", render: (e) => e.product.variants.map((v) => v.label).join(" · ") },
    {
      label: "Stock status",
      render: (e) => (e.card.inStock ? "IN STOCK" : "OUT OF STOCK"),
    },
    { label: "Warranty", render: (e) => (e.product.warrantyMonths ? `${e.product.warrantyMonths} months` : "—") },
    ...specKeys.map((k) => ({ label: k, render: (e: Entry) => e.product.specs[k] ?? "—" })),
  ];

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <div className={`container ${styles.breadcrumbInner}`}>
          <Link href="/" className={styles.crumb}>
            <Home size={18} />
            Home
          </Link>
          <ChevronRight size={12} />
          <span className={styles.crumbActive}>Compare</span>
        </div>
      </nav>

      <div className={`container ${styles.content}`}>
        {!hydrated ? null : slugs.length === 0 ? (
          <div className={styles.empty}>
            <p>No products to compare yet. Use the compare button on any product (up to 4).</p>
            <Link href="/shop" className={styles.emptyLink}>
              Browse shop
            </Link>
          </div>
        ) : cols === 0 ? (
          <p>Loading…</p>
        ) : (
          <div className={styles.table} style={{ "--cols": cols } as CSSProperties} role="table" aria-label="Product comparison">
            <div className={styles.products} role="row">
              <div className={styles.labelCell} role="rowheader" />
              {entries.map((e) => (
                <ProductHeader key={e.product.id} entry={e} />
              ))}
            </div>
            {rows.map((row, i) => (
              <div key={row.label} className={`${styles.row} ${i % 2 === 0 ? styles.rowAlt : ""}`} role="row">
                <div className={styles.label} role="rowheader">
                  {row.label}:
                </div>
                {entries.map((e) => (
                  <div key={e.product.id} className={`${styles.cell} ${row.className ?? ""}`} role="cell">
                    {row.render(e)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
