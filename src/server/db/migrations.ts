import { DEFAULT_SETTINGS } from "@/lib/store-info";
import { slugify } from "./ids";
import { CATALOG } from "./seed/catalog";
import { toProduct } from "./seed";
import type { Database } from "./store";

/**
 * Forward-only, non-destructive migrations for the mock database. Each step
 * upgrades one version so existing data (orders, edited products) survives.
 * Returns null when the file is from an unknown/newer version.
 */
type AnyDb = Partial<Database> & { version: number };

const steps: Record<number, (db: AnyDb) => AnyDb> = {
  // v1 → v2: reviews, contact inbox, notification outbox, settings, reset tokens.
  1: (db) => ({
    ...db,
    version: 2,
    reviews: [],
    messages: [],
    outbox: [],
    resetTokens: [],
    settings: structuredClone(DEFAULT_SETTINGS),
    orders: (db.orders ?? []).map((o) => ({ channel: "online" as const, ...o })),
  }),
  // v2 → v3: names with "+" (e.g. "Galaxy S25+") used to slugify to the same slug,
  // product id and variant ids as the plain model. Give them their own.
  2: (db) => ({
    ...db,
    version: 3,
    products: (db.products ?? []).map((p) => {
      const slug = slugify(p.name);
      if (slug === p.slug || !p.name.includes("+")) return p;
      const rename = (id: string) => id.replace(p.slug, slug);
      return { ...p, slug, id: rename(p.id), variants: p.variants.map((v) => ({ ...v, id: rename(v.id) })) };
    }),
  }),
  // v3 → v4: products from the shop's Instagram flyers (Nov–Dec 2026). New catalogue
  // entries are added; models they replace are archived (kept for order history).
  3: (db) => {
    const products = db.products ?? [];
    const have = new Set(products.map((p) => p.slug));
    const now = Date.now();
    const added = CATALOG.flatMap((e, i) => {
      const p = toProduct(e, i, now);
      return have.has(p.slug) ? [] : [p];
    });
    return {
      ...db,
      version: 4,
      products: [
        ...products.map((p) => (SUPERSEDED.includes(p.slug) && p.status === "active" ? { ...p, status: "archived" as const } : p)),
        ...added,
      ],
    };
  },
  // v4 → v5: product photos were re-cut and moved to /images/products/, so browsers
  // that cached the old (boxed) versions under /images/catalog/ fetch the new ones.
  4: (db) => ({
    ...db,
    version: 5,
    products: (db.products ?? []).map((p) => ({ ...p, images: (p.images ?? []).map((src) => src.replace(/^\/images\/catalog\//, "/images/products/")) })),
  }),
  // v5 → v6: Televisions and Air Conditioners categories; add their catalogue products.
  5: (db) => {
    const products = db.products ?? [];
    const have = new Set(products.map((p) => p.slug));
    const now = Date.now();
    const added = CATALOG.flatMap((e, i) => {
      if (e.category !== "televisions" && e.category !== "air-conditioners") return [];
      const p = toProduct(e, i, now);
      return have.has(p.slug) ? [] : [p];
    });
    return { ...db, version: 6, products: [...products, ...added] };
  },
  // v6 → v7: every product now carries a 1-year warranty (UK used was 3 months, accessories 6).
  6: (db) => {
    const products = (db.products ?? []).map((p) => ({ ...p, warrantyMonths: 12 }));
    // Older test fixtures carry products without text fields, so leave missing values alone.
    const summary = <T extends string | undefined>(s: T) => (s?.replace("3-month warranty", "1-year warranty") ?? s) as T;
    return { ...db, version: 7, products: products.map((p) => ({ ...p, summary: summary(p.summary), description: summary(p.description) })) };
  },
  // v7 → v8: catalogue products added since (e.g. iPhone 12 Pro Max).
  7: (db) => {
    const products = db.products ?? [];
    const have = new Set(products.map((p) => p.slug));
    const now = Date.now();
    const added = CATALOG.flatMap((e, i) => {
      const p = toProduct(e, i, now);
      return have.has(p.slug) ? [] : [p];
    });
    return { ...db, version: 8, products: [...products, ...added] };
  },
  // v8 → v9: variants list their options ("256GB · eSIM · Unlocked", "128GB · Wi-Fi + Cellular") and
  // the product page shows a row of choices per option. These products get their catalogue variants
  // with SIM, network-lock and connectivity choices.
  8: (db) => {
    const fresh = new Map(CATALOG.map((e, i) => toProduct(e, i, Date.now())).map((p) => [p.slug, p]));
    const products = (db.products ?? []).map((p) =>
      OPTION_PRODUCTS.includes(p.slug) && fresh.has(p.slug) ? { ...p, variants: fresh.get(p.slug)!.variants } : p,
    );
    return { ...db, version: 9, products };
  },
};

/** Products given SIM / network-lock / connectivity options in v9. */
const OPTION_PRODUCTS = [
  "iphone-18-pro-max", "iphone-17-pro-max", "iphone-17-pro", "iphone-17", "iphone-air",
  "iphone-13", "iphone-12-pro-max", "iphone-12", "ipad-11th-gen-a16", "ipad-air-13-m4",
];

/** Models the v4 catalogue replaced (e.g. MacBook Pro M4 → M5 Pro / M6). */
const SUPERSEDED = ["macbook-pro-14-m4", "macbook-pro-16-m4-pro", "ipad-pro-13-m4"];

export function migrate(db: AnyDb): Database | null {
  let current = db;
  while (steps[current.version]) current = steps[current.version](current);
  return current.version === 9 ? (current as Database) : null;
}
