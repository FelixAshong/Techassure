import type { Metadata } from "next";
import { ShopPage } from "@/components/shop/ShopPage";
import { parseShopParams, PRICE_PRESETS, SHOP_PAGE_SIZE } from "@/components/shop/params";
import { CATEGORIES } from "@/lib/types";
import { brandList, homeCollections, queryProducts, toCard } from "@/server/services/catalog";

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
  const preset = PRICE_PRESETS.find((p) => p.id === params.price)!;
  const results = await queryProducts({
    q: params.q || undefined,
    category: params.category,
    brand: params.brand,
    condition: params.condition,
    min: preset.min,
    max: preset.max,
    onSale: params.deals,
    sort: params.sort,
  });
  const start = (params.page - 1) * SHOP_PAGE_SIZE;
  const [brands, home] = await Promise.all([brandList(), homeCollections()]);

  return (
    <ShopPage
      params={params}
      items={results.slice(start, start + SHOP_PAGE_SIZE).map(toCard)}
      total={results.length}
      pageSize={SHOP_PAGE_SIZE}
      brands={brands}
      categoryCounts={home.categoryCounts}
      spotlight={home.deals[0]}
    />
  );
}
