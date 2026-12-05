import { describe, expect, it } from "vitest";
import { checkCoupon, quote } from "@/lib/pricing";
import { estimateTradeIn } from "@/lib/trade-in";
import type { Coupon } from "@/lib/types";

const coupon = (over: Partial<Coupon> = {}): Coupon => ({
  code: "T10", description: "", type: "percent", value: 10, minSubtotal: 0, active: true, usageCount: 0, ...over,
});

describe("quote", () => {
  it("sums lines without float drift", () => {
    const q = quote([{ unitPrice: 0.1, quantity: 3 }, { unitPrice: 1499.99, quantity: 1 }], { method: "pickup" });
    expect(q.subtotal).toBe(1500.29);
    expect(q.total).toBe(1500.29);
  });

  it("charges Accra delivery below the free threshold and waives it above", () => {
    expect(quote([{ unitPrice: 1000, quantity: 1 }], { method: "delivery", region: "Greater Accra" }).deliveryFee).toBe(40);
    const big = quote([{ unitPrice: 5000, quantity: 1 }], { method: "delivery", region: "Greater Accra" });
    expect(big.deliveryFee).toBe(0);
    expect(big.freeDelivery).toBe(true);
  });

  it("uses the default fee outside Accra regardless of basket size", () => {
    expect(quote([{ unitPrice: 9000, quantity: 1 }], { method: "delivery", region: "Ashanti" }).deliveryFee).toBe(80);
  });

  it("applies the free-delivery threshold after discounts", () => {
    const q = quote([{ unitPrice: 5000, quantity: 1 }], { method: "delivery", region: "Greater Accra" }, coupon());
    expect(q.discount).toBe(500);
    expect(q.deliveryFee).toBe(40);
    expect(q.total).toBe(4540);
  });

  it("caps fixed discounts at the subtotal and ignores ineligible coupons", () => {
    expect(quote([{ unitPrice: 50, quantity: 1 }], { method: "pickup" }, coupon({ type: "fixed", value: 100 })).total).toBe(0);
    expect(quote([{ unitPrice: 50, quantity: 1 }], { method: "pickup" }, coupon({ minSubtotal: 100 })).discount).toBe(0);
  });
});

describe("checkCoupon", () => {
  it("rejects inactive, expired and exhausted codes", () => {
    expect(checkCoupon(coupon({ active: false }), 100).ok).toBe(false);
    expect(checkCoupon(coupon({ expiresAt: "2020-01-01T00:00:00Z" }), 100).ok).toBe(false);
    expect(checkCoupon(coupon({ usageLimit: 1, usageCount: 1 }), 100).ok).toBe(false);
    expect(checkCoupon(coupon(), 100).ok).toBe(true);
  });
});

describe("estimateTradeIn", () => {
  it("prices known devices by grade and returns null for unknown ones", () => {
    const mint = estimateTradeIn({ model: "iPhone 15 Pro", storage: "128GB", grade: "mint", issues: [] })!;
    const fair = estimateTradeIn({ model: "iPhone 15 Pro", storage: "128GB", grade: "fair", issues: [] })!;
    expect(mint.min).toBeLessThan(mint.max);
    expect(fair.max).toBeLessThan(mint.max);
    expect(estimateTradeIn({ model: "Nokia 3310", storage: "1GB", grade: "mint", issues: [] })).toBeNull();
  });
});
