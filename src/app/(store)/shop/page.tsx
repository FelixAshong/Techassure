import type { Metadata } from "next";
import { ShopPage } from "@/components/shop/ShopPage";
import { facetRow, parseShopParams, rowMatches, SHOP_PAGE_SIZE } from "@/components/shop/params";
import { categoryTiles } from "@/lib/product";
import { CATEGORIES } from "@/lib/types";
import { queryProducts, toCard, totalStock } from "@/server/services/catalog";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const p = parseShopParams(await searchParams);
  const cat = CATEGORIES.find((c) => c.slug === p.category);
  return {
    title: p.q ? `Search: ${p.q}` : p.deals ? "Deals" : cat ? `${cat.name} in Accra` : "Shop phones, laptops & accessories",
    description: `Buy ${cat?.name.toLowerCase() ?? "phones, laptops and accessories"} — brand new and UK used, with warranty. Pickup at UPSA or delivery across Ghana.`,
  };
}

export default async function ShopRoute({ searchParams }: Props) {
  const params = parseShopParams(await searchParams);
  // The search text and sort narrow the pool here; every other filter is applied with the same
  // rule the browser uses for the counts, so a count always matches what the filter shows.
  const pool = await queryProducts({ q: params.q || undefined, sort: params.sort });
  const rows = pool.map(facetRow);
  const results = pool.filter((_, i) => rowMatches(rows[i], params));
  const shown = Math.min(results.length, params.page * SHOP_PAGE_SIZE);

  return (
    <ShopPage
      params={params}
      items={results.slice(0, shown).map(toCard)}
      total={results.length}
      rows={rows}
      tiles={categoryTiles(pool.filter((p) => totalStock(p) > 0))}
    />
  );
}
