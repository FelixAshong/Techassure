import "server-only";
import { leadImage, primaryVariant, toCard, totalStock } from "@/lib/product";
import type { ProductInput } from "@/lib/schemas";
import type {
  CategorySlug,
  Condition,
  Product,
  ProductCardDTO,
  ProductVariant,
  PublicUser,
} from "@/lib/types";

export { leadImage, primaryVariant, toCard, totalStock };
import { audit, newId, nowIso, uniqueSlug } from "@/server/db/ids";
import { db, transact } from "@/server/db/store";
import { notFound } from "@/server/errors";

export type ProductQuery = {
  q?: string;
  category?: CategorySlug;
  brand?: string[];
  condition?: Condition[];
  min?: number;
  max?: number;
  inStock?: boolean;
  onSale?: boolean;
  sort?: "featured" | "price-asc" | "price-desc" | "newest" | "rating";
  includeInactive?: boolean;
};

function matches(p: Product, q: ProductQuery): boolean {
  if (!q.includeInactive && p.status !== "active") return false;
  if (q.category && p.category !== q.category) return false;
  if (q.brand?.length && !q.brand.includes(p.brand)) return false;
  if (q.condition?.length && !q.condition.includes(p.condition)) return false;
  if (q.inStock && totalStock(p) === 0) return false;
  if (q.onSale && !p.variants.some((v) => v.compareAtPrice && v.compareAtPrice > v.price)) return false;
  const price = primaryVariant(p).price;
  if (q.min !== undefined && price < q.min) return false;
  if (q.max !== undefined && price > q.max) return false;
  if (q.q) {
    // Variant labels make storage searchable ("256GB"), which the header menu links to.
    const hay = `${p.name} ${p.brand} ${p.tags.join(" ")} ${p.category} ${p.variants.map((v) => v.label).join(" ")}`.toLowerCase();
    if (!q.q.toLowerCase().split(/\s+/).filter(Boolean).every((t) => termMatches(hay, t))) return false;
  }
  return true;
}

/**
 * Words match anywhere ("gala" finds Galaxy), but numbers match whole numbers only, with an
 * optional storage unit: "12" finds "iPhone 12" and "12GB" but not "128GB", or every phone would match.
 */
function termMatches(hay: string, term: string): boolean {
  if (!/^\d+$/.test(term)) return hay.includes(term);
  return new RegExp(`(?:^|[^a-z0-9])${term}(?:gb|tb)?(?:$|[^a-z0-9])`).test(hay);
}

const SORTERS: Record<NonNullable<ProductQuery["sort"]>, (a: Product, b: Product) => number> = {
  featured: (a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating,
  "price-asc": (a, b) => primaryVariant(a).price - primaryVariant(b).price,
  "price-desc": (a, b) => primaryVariant(b).price - primaryVariant(a).price,
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  rating: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
};

export async function queryProducts(q: ProductQuery = {}): Promise<Product[]> {
  const { products } = await db();
  return products.filter((p) => matches(p, q)).sort(SORTERS[q.sort ?? "featured"]);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  return (await db()).products.find((p) => p.slug === slug && p.status === "active");
}

export async function getProductById(id: string): Promise<Product | undefined> {
  return (await db()).products.find((p) => p.id === id);
}

export async function getRelated(p: Product, limit = 5): Promise<ProductCardDTO[]> {
  const pool = await queryProducts({ category: p.category, inStock: true });
  return pool.filter((x) => x.id !== p.id).slice(0, limit).map(toCard);
}

/**
 * "Frequently bought together": the product's own bundleSlugs when set, otherwise in-stock
 * accessories ranked by tags shared with the product (then brand, then price).
 */
export async function getBundle(p: Product, limit = 4): Promise<ProductCardDTO[]> {
  const pool = (await queryProducts({ inStock: true })).filter((x) => x.id !== p.id);
  if (p.bundleSlugs?.length) {
    return p.bundleSlugs.flatMap((slug) => pool.filter((x) => x.slug === slug)).slice(0, limit).map(toCard);
  }
  if (p.category === "accessories") return [];
  const tags = new Set([...p.tags, p.brand].map((t) => t.toLowerCase()));
  const score = (x: Product) => x.tags.filter((t) => tags.has(t.toLowerCase())).length + (x.brand === p.brand ? 1 : 0);
  return pool
    .filter((x) => x.category === "accessories" && x.tags.some((t) => tags.has(t.toLowerCase())))
    .sort((a, b) => score(b) - score(a) || primaryVariant(a).price - primaryVariant(b).price)
    .slice(0, limit)
    .map(toCard);
}

/** Units sold per product, from non-cancelled orders. */
async function salesByProduct(): Promise<Map<string, number>> {
  const sold = new Map<string, number>();
  for (const o of (await db()).orders) {
    if (o.status === "cancelled") continue;
    for (const l of o.lines) sold.set(l.productId, (sold.get(l.productId) ?? 0) + l.quantity);
  }
  return sold;
}

/** Everything the storefront home page needs, in one call. */
export async function homeCollections() {
  const active = await queryProducts({});
  const inStock = active.filter((p) => totalStock(p) > 0);
  const sold = await salesByProduct();
  const cards = (list: Product[], n: number) => list.slice(0, n).map(toCard);

  return {
    deals: cards(inStock.filter((p) => p.variants.some((v) => v.compareAtPrice)), 9),
    featured: cards(inStock.filter((p) => p.featured), 8),
    newArrivals: cards([...inStock].sort(SORTERS.newest), 8),
    bestSellers: cards([...inStock].sort((a, b) => (sold.get(b.id) ?? 0) - (sold.get(a.id) ?? 0)), 8),
    topRated: cards([...inStock].sort(SORTERS.rating), 6),
    accessories: cards(inStock.filter((p) => ["accessories", "audio", "wearables", "gaming"].includes(p.category)), 12),
    categoryCounts: active.reduce<Record<string, number>>((acc, p) => {
      acc[p.category] = (acc[p.category] ?? 0) + 1;
      return acc;
    }, {}),
  };
}

export async function brandList(): Promise<string[]> {
  const brands = new Set((await queryProducts({})).map((p) => p.brand));
  return [...brands].sort();
}

// ─── Admin mutations ────────────────────────────────────────────────────────

function buildVariants(input: ProductInput, slug: string, existing?: ProductVariant[]): ProductVariant[] {
  return input.variants.map((v, i) => ({
    id: v.id && existing?.some((e) => e.id === v.id) ? v.id : newId(),
    label: v.label,
    price: v.price,
    compareAtPrice: v.compareAtPrice && v.compareAtPrice > v.price ? v.compareAtPrice : undefined,
    stock: v.stock,
    sku: v.sku || `${slug}-${i + 1}`.toUpperCase().slice(0, 40),
  }));
}

export async function createProduct(input: ProductInput, actor: PublicUser): Promise<Product> {
  return transact((draft) => {
    const slug = uniqueSlug(draft, input.name);
    const now = nowIso();
    const product: Product = {
      ...input,
      id: newId(),
      slug,
      category: input.category as CategorySlug,
      condition: input.condition as Condition,
      variants: buildVariants(input, slug),
      rating: 0,
      reviewCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    draft.products.unshift(product);
    audit(draft, { actor: actor.email, action: "product.create", entity: "product", entityId: product.id, detail: product.name });
    return product;
  });
}

export async function updateProduct(id: string, input: ProductInput, actor: PublicUser): Promise<Product> {
  return transact((draft) => {
    const product = draft.products.find((p) => p.id === id);
    if (!product) throw notFound("Product");
    const slug = product.name === input.name ? product.slug : uniqueSlug(draft, input.name, id);
    Object.assign(product, {
      ...input,
      slug,
      category: input.category as CategorySlug,
      condition: input.condition as Condition,
      variants: buildVariants(input, slug, product.variants),
      updatedAt: nowIso(),
    });
    audit(draft, { actor: actor.email, action: "product.update", entity: "product", entityId: id, detail: product.name });
    return product;
  });
}

/** Products referenced by orders are archived (history must stay intact); others are deleted. */
export async function removeProduct(id: string, actor: PublicUser): Promise<"archived" | "deleted"> {
  return transact((draft) => {
    const idx = draft.products.findIndex((p) => p.id === id);
    if (idx === -1) throw notFound("Product");
    const product = draft.products[idx];
    const referenced = draft.orders.some((o) => o.lines.some((l) => l.productId === id));
    if (referenced) {
      product.status = "archived";
      product.updatedAt = nowIso();
    } else {
      draft.products.splice(idx, 1);
    }
    const outcome = referenced ? "archived" : "deleted";
    audit(draft, { actor: actor.email, action: `product.${outcome}`, entity: "product", entityId: id, detail: product.name });
    return outcome;
  });
}

export async function adjustStock(
  productId: string,
  variantId: string,
  stock: number,
  actor: PublicUser,
): Promise<void> {
  await transact((draft) => {
    const v = draft.products.find((p) => p.id === productId)?.variants.find((x) => x.id === variantId);
    if (!v) throw notFound("Variant");
    const before = v.stock;
    v.stock = Math.max(0, Math.floor(stock));
    audit(draft, {
      actor: actor.email,
      action: "inventory.adjust",
      entity: "variant",
      entityId: variantId,
      detail: `${v.sku}: ${before} → ${v.stock}`,
    });
  });
}
