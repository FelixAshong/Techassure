"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpDown, ChevronDown, ChevronRight, Home, Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { CATEGORIES, CONDITIONS, type CategorySlug, type Condition, type ProductCardDTO } from "@/lib/types";
import {
  countMatches,
  DEFAULT_FILTERS,
  facetCounts,
  PRICE_PRESETS,
  SHOP_PAGE_SIZE,
  SORTS,
  toQuery,
  type FacetCounts,
  type FacetRow,
  type ShopParams,
} from "./params";
import styles from "./ShopPage.module.css";

type Tile = { slug: CategorySlug; name: string; image: { src: string; alt: string } };

type Props = {
  params: ShopParams;
  items: ProductCardDTO[];
  total: number;
  rows: FacetRow[];
  tiles: Tile[];
};

/** "Under GH₵5,000" quick chip: the same bound the home page's idea tile uses. */
const UNDER_5K = 4999;
const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const fmt = (n: number) => n.toLocaleString("en-GH");

export function ShopPage({ params, items, total, rows, tiles }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const counts = useMemo(() => facetCounts(rows, params), [rows, params]);

  const go = (next: ShopParams) =>
    startTransition(() => router.replace(`${pathname}${toQuery(next)}`, { scroll: false }));
  /** Any filter change starts again from the first page. */
  const update = (patch: Partial<ShopParams>) => go({ ...params, page: 1, ...patch });
  const href = (patch: Partial<ShopParams>) => `${pathname}${toQuery({ ...params, page: 1, ...patch })}`;

  const categoryName = CATEGORIES.find((c) => c.slug === params.category)?.name;
  const title = categoryName ?? (params.q ? `Results for “${params.q}”` : params.deals ? "Deals" : "All products");
  const brandsInRange = new Set(rows.map((r) => r.brand));

  const quick: { label: string; on: boolean; patch: Partial<ShopParams> }[] = [
    { label: "On sale", on: params.deals, patch: { deals: !params.deals } },
    {
      label: "UK used",
      on: params.condition.includes("uk-used"),
      patch: { condition: toggle(params.condition, "uk-used") },
    },
    {
      label: "Under GH₵5,000",
      on: params.max === UNDER_5K && params.min === undefined,
      patch:
        params.max === UNDER_5K && params.min === undefined
          ? { max: undefined }
          : { max: UNDER_5K, min: undefined, price: "all" },
    },
    ...["Apple", "Samsung"]
      .filter((b) => brandsInRange.has(b))
      .map((b) => ({ label: b, on: params.brand.includes(b), patch: { brand: toggle(params.brand, b) } })),
  ];

  const applied = appliedFilters(params);
  const clearAll = { ...DEFAULT_FILTERS, q: "" };
  const activeCount = applied.filter((a) => a.key !== "q").length;

  return (
    <div className={styles.page}>
      <div className={`container ${styles.head}`}>
        <nav className={styles.crumbs} aria-label="Breadcrumb">
          <Link href="/">
            <Home size={14} aria-hidden /> Home
          </Link>
          <ChevronRight size={14} aria-hidden />
          {categoryName ? <Link href="/shop">Shop</Link> : <span aria-current="page">Shop</span>}
          {categoryName && (
            <>
              <ChevronRight size={14} aria-hidden />
              <span aria-current="page">{categoryName}</span>
            </>
          )}
        </nav>

        <div className={styles.titleRow}>
          <h1>{title}</h1>
          <span>{fmt(total)} items</span>
        </div>

        <ul className={styles.tiles} aria-label="Shop by category">
          <li>
            <Link
              href={href({ category: undefined })}
              scroll={false}
              replace
              className={styles.tile}
              aria-current={params.category ? undefined : "true"}
            >
              <span className={`${styles.tileImg} ${styles.tileAll}`}>
                <Image src="/images/categories/all-products.png" alt="" width={144} height={86} />
              </span>
              <b>All</b>
              <small>{fmt(Object.values(counts.category).reduce((a, b) => a + (b ?? 0), 0))} items</small>
            </Link>
          </li>
          {tiles.map((t) => {
            const on = params.category === t.slug;
            const n = counts.category[t.slug] ?? 0;
            return (
              <li key={t.slug} data-empty={!on && n === 0 ? "" : undefined}>
                <Link
                  href={href({ category: on ? undefined : t.slug })}
                  scroll={false}
                  replace
                  className={styles.tile}
                  aria-current={on ? "true" : undefined}
                >
                  <span className={styles.tileImg}>
                    <Image src={t.image.src} alt="" width={72} height={72} />
                  </span>
                  <b>{t.name}</b>
                  <small>{fmt(n)} items</small>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div className={`container ${styles.layout}`}>
        <aside className={styles.sidebar} aria-label="Filters">
          <p className={styles.sidebarTitle}>Filters</p>
          <Facets value={params} counts={counts} rows={rows} onChange={update} />
        </aside>

        <section className={styles.main} aria-busy={pending}>
          <div className={styles.quick}>
            {quick.map((c) => (
              <button
                key={c.label}
                type="button"
                className={styles.chip}
                aria-pressed={c.on}
                onClick={() => update(c.patch)}
              >
                {c.label}
              </button>
            ))}
          </div>

          {applied.length > 0 && (
            <div className={styles.applied}>
              {applied.map((a) => (
                <button key={a.key} type="button" className={styles.pill} onClick={() => update(a.clear)} aria-label={`Remove filter: ${a.label}`}>
                  {a.label} <X size={12} strokeWidth={2.4} aria-hidden />
                </button>
              ))}
              <button type="button" className={styles.clear} onClick={() => update(clearAll)}>
                Clear all
              </button>
            </div>
          )}

          <div className={styles.toolbar}>
            <span className={styles.muted} role="status">
              {fmt(total)} items
            </span>
            <label className={styles.sort}>
              Sort by
              <select value={params.sort} onChange={(e) => update({ sort: e.target.value as ShopParams["sort"] })}>
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className={styles.grid} style={{ opacity: pending ? 0.6 : 1 }}>
            {items.map((p) => (
              <ProductCard key={p.id} product={p} variant="tile" />
            ))}
          </div>

          {total === 0 && (
            <div className={styles.empty}>
              <p>No products match these filters. Can&apos;t find it? Call or WhatsApp us — we source on request.</p>
              {applied.length > 0 && (
                <button type="button" className={styles.btnOutline} onClick={() => update(clearAll)}>
                  Clear all filters
                </button>
              )}
            </div>
          )}

          {total > 0 && (
            <div className={styles.more}>
              <p>
                Showing <b>{fmt(items.length)}</b> of {fmt(total)} items
              </p>
              <div className={styles.progress} aria-hidden>
                <i style={{ width: `${Math.round((items.length / total) * 100)}%` }} />
              </div>
              {items.length < total && (
                <button
                  type="button"
                  className={styles.btnOutline}
                  disabled={pending}
                  onClick={() => go({ ...params, page: params.page + 1 })}
                >
                  {pending ? "Loading…" : `Load ${Math.min(SHOP_PAGE_SIZE, total - items.length)} more`}
                </button>
              )}
            </div>
          )}
        </section>
      </div>

      <FilterSheet params={params} rows={rows} activeCount={activeCount} onApply={(next) => go({ ...next, page: 1 })} />
    </div>
  );
}

/** The filters that are on, each as a removable pill. */
function appliedFilters(p: ShopParams) {
  const preset = PRICE_PRESETS.find((x) => x.id === p.price);
  const range =
    p.min !== undefined && p.max !== undefined
      ? `GH₵${fmt(p.min)} – ${fmt(p.max)}`
      : p.min !== undefined
        ? `From GH₵${fmt(p.min)}`
        : p.max !== undefined
          ? `Up to GH₵${fmt(p.max)}`
          : undefined;
  const out: { key: string; label: string; clear: Partial<ShopParams> }[] = [];
  if (p.q) out.push({ key: "q", label: `“${p.q}”`, clear: { q: "" } });
  if (p.category)
    out.push({ key: "cat", label: CATEGORIES.find((c) => c.slug === p.category)!.name, clear: { category: undefined } });
  for (const c of p.condition) out.push({ key: `c-${c}`, label: CONDITIONS[c], clear: { condition: p.condition.filter((x) => x !== c) } });
  if (p.deals) out.push({ key: "deals", label: "On sale", clear: { deals: false } });
  if (preset && p.price !== "all") out.push({ key: "price", label: preset.label, clear: { price: "all" } });
  if (range) out.push({ key: "range", label: range, clear: { min: undefined, max: undefined } });
  for (const b of p.brand) out.push({ key: `b-${b}`, label: b, clear: { brand: p.brand.filter((x) => x !== b) } });
  if (!p.inStock) out.push({ key: "stock", label: "Including sold out", clear: { inStock: true } });
  return out;
}

type FacetsProps = {
  value: ShopParams;
  counts: FacetCounts;
  rows: FacetRow[];
  onChange: (patch: Partial<ShopParams>) => void;
  /** The phone sheet lists categories too; on wider screens the tiles above do that job. */
  withCategory?: boolean;
};

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className={styles.group} open>
      <summary>
        {title}
        <ChevronDown size={16} aria-hidden />
      </summary>
      <div className={styles.groupBody}>{children}</div>
    </details>
  );
}

function Option({
  type = "checkbox",
  name,
  label,
  count,
  checked,
  onChange,
}: {
  type?: "checkbox" | "radio";
  name?: string;
  label: string;
  count?: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className={styles.option} data-empty={!checked && count === 0 ? "" : undefined}>
      <input type={type} name={name} checked={checked} onChange={onChange} />
      <span>{label}</span>
      {count !== undefined && <em>{fmt(count)}</em>}
    </label>
  );
}

function Facets({ value, counts, rows, onChange, withCategory = false }: FacetsProps) {
  const [brandQuery, setBrandQuery] = useState("");
  const [allBrands, setAllBrands] = useState(false);
  const [min, setMin] = useState(value.min?.toString() ?? "");
  const [max, setMax] = useState(value.max?.toString() ?? "");
  // Keep the boxes in step when the range changes elsewhere (a pill, Clear all, a quick chip).
  const [seen, setSeen] = useState([value.min, value.max]);
  if (seen[0] !== value.min || seen[1] !== value.max) {
    setSeen([value.min, value.max]);
    setMin(value.min?.toString() ?? "");
    setMax(value.max?.toString() ?? "");
  }

  const brandTotals = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows) m.set(r.brand, (m.get(r.brand) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([b]) => b);
  }, [rows]);
  const query = brandQuery.trim().toLowerCase();
  // Brands with nothing under the other filters drop out of the list, unless ticked.
  const matching = brandTotals.filter(
    (b) => (counts.brand[b] || value.brand.includes(b)) && (!query || b.toLowerCase().includes(query)),
  );
  const brands = query || allBrands ? matching : matching.slice(0, 8);
  // A ticked brand stays visible even when the list is cut short.
  for (const b of value.brand) if (!brands.includes(b) && matching.includes(b)) brands.push(b);

  const applyRange = () => {
    const a = min === "" ? undefined : Math.max(0, Math.round(Number(min)));
    const b = max === "" ? undefined : Math.max(0, Math.round(Number(max)));
    const [lo, hi] = a !== undefined && b !== undefined && a > b ? [b, a] : [a, b];
    onChange({ min: Number.isFinite(lo) ? lo : undefined, max: Number.isFinite(hi) ? hi : undefined, price: "all" });
  };

  return (
    <>
      {withCategory && (
        <Group title="Category">
          <Option type="radio" name="sheet-category" label="All categories" checked={!value.category} onChange={() => onChange({ category: undefined })} />
          {CATEGORIES.map((c) => (
            <Option
              key={c.slug}
              type="radio"
              name="sheet-category"
              label={c.name}
              count={counts.category[c.slug] ?? 0}
              checked={value.category === c.slug}
              onChange={() => onChange({ category: c.slug })}
            />
          ))}
        </Group>
      )}

      <Group title="Condition">
        {(Object.keys(CONDITIONS) as Condition[])
          .filter((c) => rows.some((r) => r.condition === c))
          .map((c) => (
            <Option
              key={c}
              label={CONDITIONS[c]}
              count={counts.condition[c] ?? 0}
              checked={value.condition.includes(c)}
              onChange={() => onChange({ condition: toggle(value.condition, c) })}
            />
          ))}
        <Option label="On sale" count={counts.deals} checked={value.deals} onChange={() => onChange({ deals: !value.deals })} />
      </Group>

      <Group title="Price (GH₵)">
        <form
          className={styles.range}
          onSubmit={(e) => {
            e.preventDefault();
            applyRange();
          }}
        >
          <input inputMode="numeric" pattern="[0-9]*" placeholder="Min" aria-label="Minimum price" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} />
          <span aria-hidden>–</span>
          <input inputMode="numeric" pattern="[0-9]*" placeholder="Max" aria-label="Maximum price" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} />
          <button type="submit">Go</button>
        </form>
        {PRICE_PRESETS.filter((x) => x.id !== "all").map((x) => (
          <Option
            key={x.id}
            label={x.label}
            count={counts.price[x.id] ?? 0}
            checked={value.price === x.id}
            onChange={() => onChange({ price: value.price === x.id ? "all" : x.id, min: undefined, max: undefined })}
          />
        ))}
      </Group>

      <Group title="Brand">
        {(brandTotals.length > 8 || query) && (
          <div className={styles.brandSearch}>
            <Search size={15} aria-hidden />
            <input type="search" placeholder="Search brands" aria-label="Search brands" value={brandQuery} onChange={(e) => setBrandQuery(e.target.value)} />
          </div>
        )}
        {brands.map((b) => (
          <Option key={b} label={b} count={counts.brand[b] ?? 0} checked={value.brand.includes(b)} onChange={() => onChange({ brand: toggle(value.brand, b) })} />
        ))}
        {!query && matching.length > 8 && (
          <button type="button" className={styles.moreLink} onClick={() => setAllBrands(!allBrands)}>
            {allBrands ? "Show fewer" : `+ ${matching.length - 8} more`}
          </button>
        )}
        {query && !matching.length && <p className={styles.muted}>No brand called “{brandQuery}”.</p>}
      </Group>

      <Group title="Availability">
        <Option label="In stock only" count={counts.inStock} checked={value.inStock} onChange={() => onChange({ inStock: !value.inStock })} />
      </Group>
    </>
  );
}

/** Phones: a sticky Filter | Sort bar. Filter slides a panel up from the bottom; it keeps a draft
    with a live "Show N results" count until the shopper applies it. Swipe down, tap outside, ×,
    Esc or the phone's Back button close it without changing anything. */
function FilterSheet({
  params,
  rows,
  activeCount,
  onApply,
}: {
  params: ShopParams;
  rows: FacetRow[];
  activeCount: number;
  onApply: (next: ShopParams) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(params);
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ y: number; dy: number } | null>(null);

  const draftCounts = useMemo(() => facetCounts(rows, draft), [rows, draft]);
  const n = countMatches(rows, draft);

  const show = () => {
    setDraft(params);
    setOpen(true);
    // An extra history entry, so the phone's Back button closes the panel instead of leaving the page.
    window.history.pushState(window.history.state, "");
  };
  const close = () => window.history.back(); // popstate below does the closing

  useEffect(() => {
    if (!open) return;
    const onPop = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("popstate", onPop);
    window.addEventListener("keydown", onKey);
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    closeBtn.current?.focus();
    const back = opener.current;
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("keydown", onKey);
      root.style.overflow = before;
      back?.focus();
    };
  }, [open]);

  const apply = () => {
    setOpen(false);
    // Replaces the panel's history entry, so Back afterwards returns to the previous filters.
    onApply(draft);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    drag.current = { y: e.clientY, dy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    panel.current?.setAttribute("data-drag", "");
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || !panel.current) return;
    drag.current.dy = Math.max(0, e.clientY - drag.current.y);
    panel.current.style.transform = `translateY(${drag.current.dy}px)`;
  };
  const onPointerUp = () => {
    if (!drag.current || !panel.current) return;
    const far = drag.current.dy > 90;
    drag.current = null;
    panel.current.removeAttribute("data-drag");
    panel.current.style.transform = "";
    if (far) close();
  };

  const sortLabel = SORTS.find((s) => s.id === params.sort)?.label;

  return (
    <>
      <div className={styles.mobileBar}>
        <button ref={opener} type="button" onClick={show} aria-haspopup="dialog" aria-expanded={open}>
          <SlidersHorizontal size={16} aria-hidden /> Filter
          {activeCount > 0 && <span className={styles.badge}>{activeCount}</span>}
        </button>
        <label>
          <ArrowUpDown size={16} aria-hidden /> Sort: {sortLabel}
          <select
            aria-label="Sort by"
            value={params.sort}
            onChange={(e) => onApply({ ...params, sort: e.target.value as ShopParams["sort"] })}
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className={styles.sheet} data-open={open ? "" : undefined} inert={!open} onClick={(e) => e.target === e.currentTarget && close()}>
        <div ref={panel} className={styles.sheetPanel} role="dialog" aria-modal="true" aria-label="Filters">
          <div className={styles.sheetHead} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
            <i className={styles.grab} aria-hidden />
            <b>Filters</b>
            <button ref={closeBtn} type="button" aria-label="Close filters" onClick={close}>
              <X size={20} aria-hidden />
            </button>
          </div>
          <div className={styles.sheetBody}>
            {open && <Facets value={draft} counts={draftCounts} rows={rows} withCategory onChange={(patch) => setDraft((d) => ({ ...d, ...patch }))} />}
          </div>
          <div className={styles.sheetFoot}>
            <button type="button" className={styles.btnOutline} onClick={() => setDraft((d) => ({ ...d, ...DEFAULT_FILTERS }))}>
              Clear all
            </button>
            <button type="button" className={styles.btn} disabled={n === 0} onClick={apply}>
              {n === 0 ? "No matches" : `Show ${fmt(n)} result${n === 1 ? "" : "s"}`}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
