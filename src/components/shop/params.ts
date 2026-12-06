import { primaryVariant, totalStock } from "@/lib/product";
import { CATEGORIES, CONDITIONS, type CategorySlug, type Condition, type Product } from "@/lib/types";

/** Shop filter state, parsed from (and serialised to) the URL. Isomorphic. */
export type ShopParams = {
  q: string;
  category?: CategorySlug;
  brand: string[];
  condition: Condition[];
  /** A PRICE_PRESETS id; "all" when a custom min/max (or nothing) is set. */
  price: string;
  /** Custom price range in GH₵, both ends included. */
  min?: number;
  max?: number;
  /** Only products with a real price drop (a compare-at price). */
  deals: boolean;
  /** Hide sold-out products (the default; `stock=all` in the URL shows them). */
  inStock: boolean;
  sort: "featured" | "price-asc" | "price-desc" | "newest";
  /** How many pages of results are loaded ("Load more" adds one). */
  page: number;
};

/** Presets cover [min, max): GH₵1,000 is in "1,000 – 5,000", not "Under 1,000". */
export const PRICE_PRESETS = [
  { id: "all", label: "Any price", min: undefined, max: undefined },
  { id: "u1000", label: "Under GH₵1,000", min: 0, max: 1000 },
  { id: "1000-5000", label: "GH₵1,000 – 5,000", min: 1000, max: 5000 },
  { id: "5000-10000", label: "GH₵5,000 – 10,000", min: 5000, max: 10000 },
  { id: "10000-20000", label: "GH₵10,000 – 20,000", min: 10000, max: 20000 },
  { id: "20000+", label: "GH₵20,000 and up", min: 20000, max: undefined },
] as const;

// No "Top rated": products have no reviews yet. An old `sort=rating` link falls back to Featured.
export const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
] as const;

export type PricePreset = (typeof PRICE_PRESETS)[number];
export const inPreset = (price: number, x: PricePreset) =>
  (x.min === undefined || price >= x.min) && (x.max === undefined || price < x.max);

export const SHOP_PAGE_SIZE = 12;

export const DEFAULT_FILTERS = {
  category: undefined,
  brand: [],
  condition: [],
  price: "all",
  min: undefined,
  max: undefined,
  deals: false,
  inStock: true,
} satisfies Partial<ShopParams>;

type Raw = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const list = (v: string | string[] | undefined) => one(v).split(",").map((s) => s.trim()).filter(Boolean);
const amount = (v: string | string[] | undefined) => {
  const n = Number.parseInt(one(v), 10);
  return Number.isFinite(n) && n >= 0 ? Math.min(n, 10_000_000) : undefined;
};

export function parseShopParams(raw: Raw): ShopParams {
  const category = one(raw.category);
  const sort = one(raw.sort);
  const price = one(raw.price);
  const min = amount(raw.min);
  const max = amount(raw.max);
  return {
    q: one(raw.q).slice(0, 100),
    category: CATEGORIES.some((c) => c.slug === category) ? (category as CategorySlug) : undefined,
    brand: list(raw.brand).slice(0, 20),
    condition: list(raw.condition).filter((c): c is Condition => c in CONDITIONS),
    price: min === undefined && max === undefined && PRICE_PRESETS.some((p) => p.id === price) ? price : "all",
    min,
    max,
    deals: one(raw.deals) === "1",
    inStock: one(raw.stock) !== "all",
    sort: SORTS.some((s) => s.id === sort) ? (sort as ShopParams["sort"]) : "featured",
    page: Math.max(1, Math.min(50, Number.parseInt(one(raw.page), 10) || 1)),
  };
}

/** Serialises filter state into a query string ("" or "?…"). */
export function toQuery(p: ShopParams): string {
  const sp = new URLSearchParams();
  if (p.q) sp.set("q", p.q);
  if (p.category) sp.set("category", p.category);
  if (p.brand.length) sp.set("brand", p.brand.join(","));
  if (p.condition.length) sp.set("condition", p.condition.join(","));
  if (p.price !== "all") sp.set("price", p.price);
  if (p.min !== undefined) sp.set("min", String(p.min));
  if (p.max !== undefined) sp.set("max", String(p.max));
  if (p.deals) sp.set("deals", "1");
  if (!p.inStock) sp.set("stock", "all");
  if (p.sort !== "featured") sp.set("sort", p.sort);
  if (p.page > 1) sp.set("page", String(p.page));
  const s = sp.toString();
  return s ? `?${s}` : "";
}

/** What the filters look at, per product. Small enough to send every row to the browser,
    so filter counts (and the phone sheet's "Show N results") update without a server trip. */
export type FacetRow = {
  category: CategorySlug;
  condition: Condition;
  brand: string;
  price: number;
  onSale: boolean;
  inStock: boolean;
};

export function facetRow(p: Product): FacetRow {
  const v = primaryVariant(p);
  return {
    category: p.category,
    condition: p.condition,
    brand: p.brand,
    price: v.price,
    onSale: p.variants.some((x) => x.compareAtPrice !== undefined && x.compareAtPrice > x.price),
    inStock: totalStock(p) > 0,
  };
}

export type FacetGroup = "category" | "condition" | "brand" | "price" | "deals" | "inStock";

/** The one definition of what the shop filters mean; the server uses it for the results too.
    `skip` ignores one group, which is how each option's count is worked out. */
export function rowMatches(r: FacetRow, p: ShopParams, skip?: FacetGroup): boolean {
  if (skip !== "category" && p.category && r.category !== p.category) return false;
  if (skip !== "condition" && p.condition.length && !p.condition.includes(r.condition)) return false;
  if (skip !== "brand" && p.brand.length && !p.brand.includes(r.brand)) return false;
  if (skip !== "deals" && p.deals && !r.onSale) return false;
  if (skip !== "inStock" && p.inStock && !r.inStock) return false;
  if (skip !== "price") {
    const preset = PRICE_PRESETS.find((x) => x.id === p.price);
    if (preset && !inPreset(r.price, preset)) return false;
    if (p.min !== undefined && r.price < p.min) return false;
    if (p.max !== undefined && r.price > p.max) return false;
  }
  return true;
}

export const countMatches = (rows: FacetRow[], p: ShopParams) => rows.filter((r) => rowMatches(r, p)).length;

/** How many products each option would show, given every other filter that is on. */
export function facetCounts(rows: FacetRow[], p: ShopParams) {
  const tally = <K extends string>(group: FacetGroup, key: (r: FacetRow) => K | K[] | undefined) => {
    const out: Partial<Record<K, number>> = {};
    for (const r of rows) {
      if (!rowMatches(r, p, group)) continue;
      const k = key(r);
      for (const x of Array.isArray(k) ? k : k === undefined ? [] : [k]) out[x] = (out[x] ?? 0) + 1;
    }
    return out;
  };
  return {
    category: tally("category", (r) => r.category),
    condition: tally("condition", (r) => r.condition),
    brand: tally("brand", (r) => r.brand),
    price: tally("price", (r) => PRICE_PRESETS.filter((x) => inPreset(r.price, x)).map((x) => x.id)),
    deals: tally("deals", (r) => (r.onSale ? "yes" : undefined)).yes ?? 0,
    inStock: tally("inStock", (r) => (r.inStock ? "yes" : undefined)).yes ?? 0,
  };
}

export type FacetCounts = ReturnType<typeof facetCounts>;
