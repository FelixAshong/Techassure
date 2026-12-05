import "server-only";
import type { z } from "zod";
import type { reviewInput } from "@/lib/schemas";
import type { PublicUser, Review } from "@/lib/types";
import { audit, newId, nowIso } from "@/server/db/ids";
import { db, transact, type Database } from "@/server/db/store";
import { conflict, notFound } from "@/server/errors";

/** Product rating is derived from approved reviews only. */
function recompute(draft: Database, productId: string) {
  const approved = draft.reviews.filter((r) => r.productId === productId && r.status === "approved");
  const product = draft.products.find((p) => p.id === productId);
  if (!product) return;
  product.reviewCount = approved.length;
  product.rating = approved.length ? Math.round((approved.reduce((n, r) => n + r.rating, 0) / approved.length) * 10) / 10 : 0;
}

export async function approvedReviews(productId: string): Promise<Review[]> {
  return (await db()).reviews.filter((r) => r.productId === productId && r.status === "approved");
}

export async function submitReview(productId: string, user: PublicUser, input: z.infer<typeof reviewInput>): Promise<Review> {
  return transact((draft) => {
    if (!draft.products.some((p) => p.id === productId && p.status === "active")) throw notFound("Product");
    if (draft.reviews.some((r) => r.productId === productId && r.userId === user.id && r.status !== "rejected")) {
      throw conflict("You've already reviewed this product");
    }
    const verified = draft.orders.some(
      (o) => o.userId === user.id && o.status === "delivered" && o.lines.some((l) => l.productId === productId),
    );
    const review: Review = {
      id: newId(),
      productId,
      userId: user.id,
      name: user.name.split(" ")[0] + (user.name.includes(" ") ? ` ${user.name.split(" ").at(-1)![0]}.` : ""),
      ...input,
      verified,
      status: "pending",
      createdAt: nowIso(),
    };
    draft.reviews.unshift(review);
    return review;
  });
}

export async function listReviews(status?: Review["status"]) {
  const { reviews, products } = await db();
  return reviews
    .filter((r) => !status || r.status === status)
    .map((r) => ({ ...r, productName: products.find((p) => p.id === r.productId)?.name ?? "Deleted product" }));
}

export async function moderateReview(id: string, status: "approved" | "rejected", actor: PublicUser): Promise<void> {
  await transact((draft) => {
    const r = draft.reviews.find((x) => x.id === id);
    if (!r) throw notFound("Review");
    r.status = status;
    recompute(draft, r.productId);
    audit(draft, { actor: actor.email, action: `review.${status}`, entity: "review", entityId: id, detail: `${r.rating}★ ${r.title}` });
  });
}
