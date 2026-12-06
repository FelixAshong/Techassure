import { DEFAULT_DELIVERY } from "./store-info";
import { multiplyMoney, sumMoney, toCedis, toPesewas } from "./money";
import type { Coupon, DeliveryConfig, DeliveryMethod } from "./types";

export type PricedLine = { unitPrice: number; quantity: number };

export type Quote = {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  freeDelivery: boolean;
  /** Delivery is paid to our rider; the price is sent when the order goes out, so it isn't in `total`. */
  deliveryLater: boolean;
};

export type CouponCheck = { ok: true } | { ok: false; reason: string };

export function checkCoupon(coupon: Coupon, subtotal: number, now = new Date()): CouponCheck {
  if (!coupon.active) return { ok: false, reason: "This code is no longer active." };
  if (coupon.expiresAt && new Date(coupon.expiresAt) < now)
    return { ok: false, reason: "This code has expired." };
  if (coupon.usageLimit !== undefined && coupon.usageCount >= coupon.usageLimit)
    return { ok: false, reason: "This code has reached its usage limit." };
  if (subtotal < coupon.minSubtotal)
    return { ok: false, reason: `Spend at least GH₵${coupon.minSubtotal} to use this code.` };
  return { ok: true };
}

/**
 * The usual fee for a trip, from Admin → Settings. Checkout charges pickup fees only; for delivery this
 * is the rider fee staff are offered when an order goes out (they can change it).
 */
export function deliveryFeeFor(
  method: DeliveryMethod,
  region: string | undefined,
  subtotalAfterDiscount: number,
  config: DeliveryConfig = DEFAULT_DELIVERY,
): { fee: number; free: boolean } {
  if (method === "pickup") return { fee: config.pickupFee, free: config.pickupFee === 0 };
  const isAccra = region === "Greater Accra";
  if (isAccra && subtotalAfterDiscount >= config.freeThreshold) return { fee: 0, free: true };
  const fee = (region ? config.fees[region] : undefined) ?? config.fees.default ?? 0;
  return { fee, free: false };
}

/**
 * Pure price calculation shared by the cart preview (client) and order
 * creation (server). The server always recomputes from catalogue prices.
 */
export function quote(
  lines: PricedLine[],
  delivery: { method: DeliveryMethod; region?: string },
  coupon?: Coupon | null,
  config: DeliveryConfig = DEFAULT_DELIVERY,
): Quote {
  const subtotal = sumMoney(lines.map((l) => multiplyMoney(l.unitPrice, l.quantity)));

  let discount = 0;
  if (coupon && checkCoupon(coupon, subtotal).ok) {
    discount =
      coupon.type === "percent"
        ? toCedis(Math.round((toPesewas(subtotal) * coupon.value) / 100))
        : Math.min(coupon.value, subtotal);
  }

  const afterDiscount = toCedis(toPesewas(subtotal) - toPesewas(discount));
  const deliveryLater = delivery.method === "delivery";
  const { fee, free } = deliveryLater ? { fee: 0, free: false } : deliveryFeeFor("pickup", undefined, afterDiscount, config);

  return {
    subtotal,
    discount,
    deliveryFee: fee,
    total: toCedis(toPesewas(afterDiscount) + toPesewas(fee)),
    freeDelivery: free,
    deliveryLater,
  };
}
