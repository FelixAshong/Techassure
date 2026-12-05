import "server-only";
import type { z } from "zod";
import { checkCoupon } from "@/lib/pricing";
import type { couponInput } from "@/lib/schemas";
import type { Coupon, PublicUser } from "@/lib/types";
import { audit, nowIso } from "@/server/db/ids";
import { db, transact } from "@/server/db/store";
import { badRequest, notFound } from "@/server/errors";

export async function subscribe(email: string): Promise<{ alreadySubscribed: boolean }> {
  return transact((draft) => {
    if (draft.subscribers.some((s) => s.email === email)) return { alreadySubscribed: true };
    draft.subscribers.unshift({ email, createdAt: nowIso() });
    return { alreadySubscribed: false };
  });
}

/** Public coupon check used by the cart. Returns only what the shopper needs. */
export async function validateCoupon(code: string, subtotal: number) {
  const coupon = (await db()).coupons.find((c) => c.code === code);
  if (!coupon) throw badRequest("That discount code is not valid");
  const check = checkCoupon(coupon, subtotal);
  if (!check.ok) throw badRequest(check.reason);
  const { usageCount: _u, usageLimit: _l, ...publicFields } = coupon;
  void _u;
  void _l;
  return publicFields;
}

export async function listCoupons(): Promise<Coupon[]> {
  return (await db()).coupons;
}

export async function listSubscribers() {
  return (await db()).subscribers;
}

export async function upsertCoupon(input: z.infer<typeof couponInput>, actor: PublicUser): Promise<Coupon> {
  return transact((draft) => {
    const existing = draft.coupons.find((c) => c.code === input.code);
    const coupon: Coupon = {
      ...input,
      expiresAt: input.expiresAt || undefined,
      usageCount: existing?.usageCount ?? 0,
    };
    if (existing) Object.assign(existing, coupon);
    else draft.coupons.unshift(coupon);
    audit(draft, { actor: actor.email, action: existing ? "coupon.update" : "coupon.create", entity: "coupon", entityId: input.code });
    return coupon;
  });
}

export async function toggleCoupon(code: string, actor: PublicUser): Promise<void> {
  await transact((draft) => {
    const c = draft.coupons.find((x) => x.code === code);
    if (!c) throw notFound("Coupon");
    c.active = !c.active;
    audit(draft, { actor: actor.email, action: c.active ? "coupon.enable" : "coupon.disable", entity: "coupon", entityId: code });
  });
}
