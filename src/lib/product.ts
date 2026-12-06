import { percentOff } from "./money";
import { CATEGORIES, type Product, type ProductCardDTO, type ProductVariant } from "./types";

/** Pure product helpers shared by server services and client components. */

const NEW_WINDOW_MS = 1000 * 60 * 60 * 24 * 21;

export const totalStock = (p: Product) => p.variants.reduce((n, v) => n + v.stock, 0);

/** Cheapest purchasable variant (falls back to cheapest overall when sold out). */
export function primaryVariant(p: Product): ProductVariant {
  const byPrice = [...p.variants].sort((a, b) => a.price - b.price);
  return byPrice.find((v) => v.stock > 0) ?? byPrice[0];
}

export function toCard(p: Product): ProductCardDTO {
  const v = primaryVariant(p);
  const off = percentOff(v.price, v.compareAtPrice);
  const inStock = totalStock(p) > 0;
  const isNew = Date.now() - new Date(p.createdAt).getTime() < NEW_WINDOW_MS;

  let badge: ProductCardDTO["badge"];
  let badgeLabel: string | undefined;
  if (!inStock) [badge, badgeLabel] = ["soldout", "SOLD OUT"];
  else if (off) [badge, badgeLabel] = ["sale", `${off}% OFF`];
  else if (isNew) [badge, badgeLabel] = ["new", "NEW"];
  else if (p.featured) [badge, badgeLabel] = ["hot", "HOT"];

  return {
    id: p.id,
    slug: p.slug,
    title: p.name,
    brand: p.brand,
    category: p.category,
    condition: p.condition,
    image: p.cardImage ?? p.images[0],
    price: v.price,
    originalPrice: v.compareAtPrice,
    badge,
    badgeLabel,
    rating: p.rating || undefined,
    reviews: p.reviewCount || undefined,
    description: p.summary,
    inStock,
    defaultVariantId: v.id,
    defaultVariantLabel: v.label,
    defaultColor: p.colors[0],
    warrantyMonths: p.warrantyMonths || undefined,
  };
}


/** One tile per category that has products: its short name, how many, and the photo of a
    featured (else the first) product. Used by the home page and the shop's category row. */
export function categoryTiles(products: Product[]) {
  return CATEGORIES.flatMap((c) => {
    const inCat = products.filter((p) => p.category === c.slug);
    if (!inCat.length) return [];
    const pick = inCat.find((p) => p.featured) ?? inCat[0];
    return [{ slug: c.slug, name: c.short, count: inCat.length, image: { src: pick.cardImage ?? pick.images[0], alt: "" } }];
  });
}
