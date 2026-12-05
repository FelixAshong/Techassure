import { getProductBySlug } from "@/server/services/catalog";
import { notFound } from "@/server/errors";
import { handler, ok } from "@/server/http";

export const GET = handler(async (_req: Request, ctx: { params: Promise<{ slug: string }> }) => {
  const product = await getProductBySlug((await ctx.params).slug);
  if (!product) throw notFound("Product");
  return ok(product);
});
