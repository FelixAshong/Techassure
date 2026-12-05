import type { MetadataRoute } from "next";
import { POLICIES } from "@/components/content/policies";
import { CATEGORIES } from "@/lib/types";
import { queryProducts } from "@/server/services/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const products = await queryProducts();
  return [
    { url: `${site}/`, changeFrequency: "daily", priority: 1 },
    { url: `${site}/shop`, changeFrequency: "daily", priority: 0.9 },
    { url: `${site}/swap`, changeFrequency: "monthly", priority: 0.7 },
    ...["/about", "/contact", "/faq", "/track-order"].map((p) => ({ url: `${site}${p}`, changeFrequency: "monthly" as const, priority: 0.5 })),
    ...POLICIES.map((p) => ({ url: `${site}/policies/${p.slug}`, changeFrequency: "yearly" as const, priority: 0.3 })),
    ...CATEGORIES.map((c) => ({ url: `${site}/shop?category=${c.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: `${site}/product/${p.slug}`, lastModified: p.updatedAt, priority: 0.7 })),
  ];
}
