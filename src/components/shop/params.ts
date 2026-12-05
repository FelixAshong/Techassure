import { CATEGORIES, CONDITIONS, type CategorySlug, type Condition } from "@/lib/types";

/** Shop filter state, parsed from (and serialised to) the URL. Isomorphic. */
export type ShopParams = {
  q: string;
  category?: CategorySlug;
  brand: string[];
  condition: Condition[];
  price: string;
  /** Only products with a real price drop (a compare-at price). */
  deals: boolean;
  sort: "featured" | "price-asc" | "price-desc" | "newest" | "rating";
  page: number;
};

export const PRICE_PRESETS = [
  { id: "all", label: "Any price", min: undefined, max: undefined },
  { id: "u1000", label: "Under GH₵1,000", min: 0, max: 1000 },
  { id: "1000-5000", label: "GH₵1,000 – 5,000", min: 1000, max: 5000 },
  { id: "5000-10000", label: "GH₵5,000 – 10,000", min: 5000, max: 10000 },
  { id: "10000-20000", label: "GH₵10,000 – 20,000", min: 10000, max: 20000 },
  { id: "20000+", label: "GH₵20,000+", min: 20000, max: undefined },
] as const;

export const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
  { id: "rating", label: "Top rated" },
] as const;

export const SHOP_PAGE_SIZE = 12;

type Raw = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const list = (v: string | string[] | undefined) => one(v).split(",").map((s) => s.trim()).filter(Boolean);

export function parseShopParams(raw: Raw): ShopParams {
  const category = one(raw.category);
  const sort = one(raw.sort);
  const price = one(raw.price);
  return {
    q: one(raw.q).slice(0, 100),
    category: CATEGORIES.some((c) => c.slug === category) ? (category as CategorySlug) : undefined,
    brand: list(raw.brand).slice(0, 20),
    condition: list(raw.condition).filter((c): c is Condition => c in CONDITIONS),
    price: PRICE_PRESETS.some((p) => p.id === price) ? price : "all",
    deals: one(raw.deals) === "1",
    sort: SORTS.some((s) => s.id === sort) ? (sort as ShopParams["sort"]) : "featured",
    page: Math.max(1, Math.min(500, Number.parseInt(one(raw.page), 10) || 1)),
  };
}
