import { percentOff } from "./money";
import { optionParts } from "./variant-options";
import { CATEGORIES, type Product, type ProductCardDTO, type ProductVariant } from "./types";

/** Pure product helpers shared by server services and client components. */

const NEW_WINDOW_MS = 1000 * 60 * 60 * 24 * 21;

/**
 * The product's main photo for thumbnails (orders, admin, link previews). A product can have no
 * gallery photos yet (the product page then says photos are coming), so fall back to the card image.
 */
export const leadImage = (p: Product) => p.images[0] ?? p.cardImage ?? "/images/logo-mark.png";

/** A photo shows a colour when its file name has "-<colour>" in it, e.g. "iphone-12-black-pair.png". */
export const photoShowsColor = (src: string, color: string) => src.includes(`-${color.toLowerCase().replace(/\s+/g, "-")}`);

/** Start on the colour the first photo shows, so the picked swatch and the photo agree. */
export const openingColor = (p: Product) => p.colors.find((c) => p.images[0] && photoShowsColor(p.images[0], c)) ?? p.colors[0];

export const totalStock = (p: Product) => p.variants.reduce((n, v) => n + v.stock, 0);

/**
 * The version the store leads with (card price, quick add, the product page's opening choice): the
 * cheapest in stock, but never a network-locked one when an unlocked one is in stock.
 */
export function primaryVariant(p: Product): ProductVariant {
  const byPrice = [...p.variants].sort((a, b) => a.price - b.price);
  const locked = (v: ProductVariant) => optionParts(v.label).some((part) => part.toLowerCase() === "locked");
  return byPrice.find((v) => v.stock > 0 && !locked(v)) ?? byPrice.find((v) => v.stock > 0) ?? byPrice[0];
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
    image: p.cardImage ?? leadImage(p),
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
    defaultColor: openingColor(p),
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
    return [{ slug: c.slug, name: c.short, count: inCat.length, image: { src: pick.cardImage ?? leadImage(pick), alt: "" } }];
  });
}
