"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft, ChevronRight, Home, LayoutGrid, Rows3, Search, X } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { formatGHS } from "@/lib/money";
import { CATEGORIES, CONDITIONS, type ProductCardDTO } from "@/lib/types";
import { PRICE_PRESETS, SORTS, type ShopParams } from "./params";
import styles from "./ShopPage.module.css";

type Props = {
  params: ShopParams;
  items: ProductCardDTO[];
  total: number;
  pageSize: number;
  brands: string[];
  categoryCounts: Record<string, number>;
  spotlight?: ProductCardDTO;
};

/** Serialises filter state into the URL; the server renders the results. */
function toQuery(p: ShopParams): string {
  const sp = new URLSearchParams();
  if (p.q) sp.set("q", p.q);
  if (p.category) sp.set("category", p.category);
  if (p.brand.length) sp.set("brand", p.brand.join(","));
  if (p.condition.length) sp.set("condition", p.condition.join(","));
  if (p.price !== "all") sp.set("price", p.price);
  if (p.deals) sp.set("deals", "1");
  if (p.sort !== "featured") sp.set("sort", p.sort);
  if (p.page > 1) sp.set("page", String(p.page));
  const s = sp.toString();
  return s ? `?${s}` : "";
}

export function ShopPage({ params, items, total, pageSize, brands, categoryCounts, spotlight }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [q, setQ] = useState(params.q);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const categoryName = CATEGORIES.find((c) => c.slug === params.category)?.name;

  function update(patch: Partial<ShopParams>) {
    const next = { ...params, page: 1, ...patch };
    startTransition(() => router.replace(`${pathname}${toQuery(next)}`, { scroll: false }));
  }
  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const chips: { label: string; clear: Partial<ShopParams> }[] = [
    ...(params.q ? [{ label: `“${params.q}”`, clear: { q: "" } }] : []),
    ...(categoryName ? [{ label: categoryName, clear: { category: undefined } }] : []),
    ...(params.deals ? [{ label: "On sale", clear: { deals: false } }] : []),
    ...(params.price !== "all"
      ? [{ label: PRICE_PRESETS.find((p) => p.id === params.price)?.label ?? "", clear: { price: "all" } }]
      : []),
    ...params.brand.map((b) => ({ label: b, clear: { brand: params.brand.filter((x) => x !== b) } })),
    ...params.condition.map((c) => ({
      label: CONDITIONS[c],
      clear: { condition: params.condition.filter((x) => x !== c) },
    })),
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
          <Link href="/shop" className={styles.crumb}>
            Shop
          </Link>
          {categoryName && (
            <>
              <ChevronRight size={12} />
              <span className={styles.crumbActive}>{categoryName}</span>
            </>
          )}
        </div>
      </nav>

      <div className={`container ${styles.layout}`}>
        <aside className={styles.sidebar}>
          <section className={styles.filterBlock}>
            <h2>Category</h2>
            <div className={styles.radioList}>
              <label className={styles.radioItem}>
                <input type="radio" name="category" checked={!params.category} onChange={() => update({ category: undefined })} />
                <span>All products</span>
              </label>
              {CATEGORIES.map((c) => (
                <label key={c.slug} className={styles.radioItem}>
                  <input
                    type="radio"
                    name="category"
                    checked={params.category === c.slug}
                    onChange={() => update({ category: c.slug })}
                  />
                  <span>
                    {c.name} <small>({categoryCounts[c.slug] ?? 0})</small>
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section className={styles.filterBlock}>
            <h2>Condition</h2>
            <div className={styles.brandGrid}>
              {(Object.keys(CONDITIONS) as (keyof typeof CONDITIONS)[]).map((c) => (
                <label key={c} className={styles.checkItem}>
                  <input
                    type="checkbox"
                    checked={params.condition.includes(c)}
                    onChange={() => update({ condition: toggle(params.condition, c) as typeof params.condition })}
                  />
                  <span>{CONDITIONS[c]}</span>
                </label>
              ))}
              <label className={styles.checkItem}>
                <input type="checkbox" checked={params.deals} onChange={() => update({ deals: !params.deals })} />
                <span>On sale</span>
              </label>
            </div>
          </section>

          <section className={styles.filterBlock}>
            <h2>Price Range</h2>
            <div className={styles.radioList}>
              {PRICE_PRESETS.map((option) => (
                <label key={option.id} className={styles.radioItem}>
                  <input type="radio" name="price" checked={params.price === option.id} onChange={() => update({ price: option.id })} />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </section>

          <section className={styles.filterBlock}>
            <h2>Brands</h2>
            <div className={styles.brandGrid}>
              {brands.map((brand) => (
                <label key={brand} className={styles.checkItem}>
                  <input type="checkbox" checked={params.brand.includes(brand)} onChange={() => update({ brand: toggle(params.brand, brand) })} />
                  <span>{brand}</span>
                </label>
              ))}
            </div>
          </section>

          {spotlight && (
            <aside className={styles.promo}>
              <div className={styles.promoImage}>
                <Image src={spotlight.image} alt="" fill sizes="180px" />
              </div>
              <h3>{spotlight.title}</h3>
              <div className={styles.promoPrice}>
                <span>Now only:</span>
                <strong>{formatGHS(spotlight.price)}</strong>
              </div>
              <Link href={`/product/${spotlight.slug}`} className={styles.promoDetails}>
                View Details
                <ArrowRight size={18} />
              </Link>
            </aside>
          )}
        </aside>

        <section className={styles.main} aria-busy={pending}>
          <div className={styles.toolbar}>
            <form
              action="/shop"
              method="get"
              className={styles.search}
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                update({ q: q.trim() });
              }}
            >
              <input type="search" name="q" placeholder="Search iPhone 16, MacBook, AirPods…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
              <button type="submit" aria-label="Search" style={{ border: 0, background: "none", display: "grid" }}>
                <Search size={20} aria-hidden />
              </button>
            </form>

            <div className={styles.toolbarRow}>
              <label className={styles.sort}>
                <span>Sort by:</span>
                <select value={params.sort} onChange={(e) => update({ sort: e.target.value as ShopParams["sort"] })}>
                  {SORTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className={styles.layoutToggle} role="group" aria-label="Product layout">
                <button
                  type="button"
                  className={layout === "grid" ? styles.layoutActive : undefined}
                  aria-pressed={layout === "grid"}
                  aria-label="Grid view"
                  onClick={() => setLayout("grid")}
                >
                  <LayoutGrid size={18} />
                </button>
                <button
                  type="button"
                  className={layout === "list" ? styles.layoutActive : undefined}
                  aria-pressed={layout === "list"}
                  aria-label="List view"
                  onClick={() => setLayout("list")}
                >
                  <Rows3 size={18} />
                </button>
              </div>
            </div>
          </div>

          <div className={styles.activeBar}>
            <div className={styles.activeFilters}>
              {chips.length > 0 && <span>Active Filters:</span>}
              {chips.map((chip) => (
                <button key={chip.label} type="button" className={styles.activeChip} onClick={() => update(chip.clear)}>
                  {chip.label}
                  <X size={14} />
                </button>
              ))}
              {chips.length > 1 && (
                <button type="button" className={styles.activeChip} onClick={() => startTransition(() => router.replace(pathname))}>
                  Clear all
                </button>
              )}
            </div>
            <p>{total.toLocaleString("en-GH")} results</p>
          </div>

          <div className={`${styles.grid} ${layout === "list" ? styles.gridList : styles.gridCols}`} style={{ opacity: pending ? 0.6 : 1 }}>
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {items.length === 0 && (
            <p className={styles.empty}>
              No products match these filters. Can&apos;t find it? Call us — we source on request.
            </p>
          )}

          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button type="button" aria-label="Previous page" disabled={params.page <= 1} onClick={() => update({ page: params.page - 1 })}>
                <ChevronLeft size={18} />
              </button>
              {Array.from({ length: totalPages }).map((_, index) => {
                const n = index + 1;
                return (
                  <button key={n} type="button" className={n === params.page ? styles.pageActive : undefined} onClick={() => update({ page: n })}>
                    {String(n).padStart(2, "0")}
                  </button>
                );
              })}
              <button type="button" aria-label="Next page" disabled={params.page >= totalPages} onClick={() => update({ page: params.page + 1 })}>
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
