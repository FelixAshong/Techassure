import "server-only";
import type { NavCategory } from "@/components/layout/CategoryMegaMenu";
import { formatGHS } from "@/lib/money";
import { CATEGORIES } from "@/lib/types";
import { queryProducts, toCard } from "./catalog";

/** Mega-menu content derived from live inventory (no hand-maintained copy). */
export async function navCategories(): Promise<NavCategory[]> {
  const products = await queryProducts({ inStock: true });
  return CATEGORIES.flatMap((c) => {
    const inCat = products.filter((p) => p.category === c.slug);
    if (!inCat.length) return [];
    const cards = inCat.map(toCard);
    const promo = cards.find((x) => x.originalPrice) ?? cards[0];
    return [
      {
        id: c.slug,
        name: c.name,
        href: `/shop?category=${c.slug}`,
        featuredTitle: `Popular ${c.short.toLowerCase()}`,
        brands: [...new Set(inCat.map((p) => p.brand))],
        featured: cards.slice(0, 3).map(({ id, slug, title, image, price, originalPrice }) => ({
          id, slug, title, image, price, originalPrice,
        })),
        promo: {
          title: promo.title,
          description: promo.description ?? "",
          priceLabel: formatGHS(promo.price),
          image: promo.image,
          href: `/product/${promo.slug}`,
        },
      },
    ];
  });
}
