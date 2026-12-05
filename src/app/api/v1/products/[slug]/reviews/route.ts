import { reviewInput } from "@/lib/schemas";
import { requireUser } from "@/server/auth/session";
import { notFound } from "@/server/errors";
import { handler, ok, parseJson, rateLimit } from "@/server/http";
import { getProductBySlug } from "@/server/services/catalog";
import { approvedReviews, submitReview } from "@/server/services/reviews";

type Ctx = { params: Promise<{ slug: string }> };

async function product(ctx: Ctx) {
  const p = await getProductBySlug((await ctx.params).slug);
  if (!p) throw notFound("Product");
  return p;
}

/** GET approved reviews (public). */
export const GET = handler(async (_req: Request, ctx: Ctx) => {
  const reviews = await approvedReviews((await product(ctx)).id);
  return ok(reviews.map(({ userId: _u, ...r }) => (void _u, r)));
});

/** POST a review (signed-in customers). Goes to moderation before it appears. */
export const POST = handler(async (req: Request, ctx: Ctx) => {
  rateLimit(req, "review", 5);
  const user = await requireUser();
  const review = await submitReview((await product(ctx)).id, user, await parseJson(req, reviewInput));
  return ok({ id: review.id, status: review.status, verified: review.verified }, { status: 201 });
});
