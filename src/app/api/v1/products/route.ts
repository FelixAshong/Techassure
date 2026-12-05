import type { NextRequest } from "next/server";
import { z } from "zod";
import { CATEGORIES, CONDITIONS } from "@/lib/types";
import { queryProducts, toCard } from "@/server/services/catalog";
import { handler, ok } from "@/server/http";

const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : undefined);

const query = z.object({
  q: z.string().max(100).optional(),
  category: z.enum(CATEGORIES.map((c) => c.slug) as [string, ...string[]]).optional(),
  brand: z.array(z.string()).optional(),
  condition: z.array(z.enum(Object.keys(CONDITIONS) as [string, ...string[]])).optional(),
  min: z.coerce.number().nonnegative().optional(),
  max: z.coerce.number().nonnegative().optional(),
  sort: z.enum(["featured", "price-asc", "price-desc", "newest", "rating"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(60).default(24),
});

/** GET /api/v1/products?q=&category=&brand=Apple,Samsung&condition=new&min=&max=&sort=&page= */
export const GET = handler(async (req: NextRequest) => {
  const sp = req.nextUrl.searchParams;
  const q = query.parse({
    q: sp.get("q") ?? undefined,
    category: sp.get("category") ?? undefined,
    brand: list(sp.get("brand")),
    condition: list(sp.get("condition")),
    min: sp.get("min") ?? undefined,
    max: sp.get("max") ?? undefined,
    sort: sp.get("sort") ?? undefined,
    page: sp.get("page") ?? undefined,
    pageSize: sp.get("pageSize") ?? undefined,
  });
  const all = await queryProducts(q as Parameters<typeof queryProducts>[0]);
  const start = (q.page - 1) * q.pageSize;
  return ok({
    items: all.slice(start, start + q.pageSize).map(toCard),
    total: all.length,
    page: q.page,
    pageSize: q.pageSize,
  });
});
