import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import type { CheckoutInput } from "@/lib/schemas";
import type { PublicUser } from "@/lib/types";
import { db, resetStoreCache } from "@/server/db/store";
import { AppError } from "@/server/errors";
import { placeOrder, trackOrder, updateOrderStatus } from "@/server/services/orders";

const dir = mkdtempSync(path.join(tmpdir(), "ta-test-"));
process.env.DATA_DIR = dir;
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const staff: PublicUser = { id: "u_staff", name: "Staff", email: "staff@test", role: "staff", createdAt: "" };

async function firstInStock() {
  const p = (await db()).products.find((x) => x.status === "active" && x.variants[0].stock >= 2)!;
  return { p, v: p.variants[0] };
}

const checkout = (productId: string, variantId: string, quantity = 1, extra: Partial<CheckoutInput> = {}): CheckoutInput => ({
  customer: { name: "Test Buyer", phone: "0241112233", email: undefined },
  lines: [{ productId, variantId, quantity }],
  delivery: { method: "pickup" },
  payment: { method: "cod" },
  ...extra,
});

beforeEach(() => {
  rmSync(path.join(dir, "db.json"), { force: true });
  resetStoreCache();
});

describe("placeOrder", () => {
  it("prices from the catalogue and reserves stock", async () => {
    const { p, v } = await firstInStock();
    const order = await placeOrder(checkout(p.id, v.id, 2));
    expect(order.subtotal).toBe(v.price * 2);
    expect(order.status).toBe("pending");
    const after = (await db()).products.find((x) => x.id === p.id)!.variants[0];
    expect(after.stock).toBe(v.stock - 2);
  });

  it("refuses to oversell and leaves stock untouched", async () => {
    const { p, v } = await firstInStock();
    await expect(placeOrder(checkout(p.id, v.id, v.stock + 1))).rejects.toBeInstanceOf(AppError);
    expect((await db()).products.find((x) => x.id === p.id)!.variants[0].stock).toBe(v.stock);
  });

  it("auto-confirms paid MoMo orders", async () => {
    const { p, v } = await firstInStock();
    const order = await placeOrder(checkout(p.id, v.id, 1, { payment: { method: "momo", momoNetwork: "MTN MoMo" } }));
    expect(order.payment.status).toBe("paid");
    expect(order.status).toBe("confirmed");
  });

  it("applies a valid coupon and counts its use", async () => {
    const { p, v } = await firstInStock();
    const before = (await db()).coupons.find((c) => c.code === "UPSA10")!.usageCount;
    const order = await placeOrder(checkout(p.id, v.id, 1, { couponCode: "UPSA10" }));
    expect(order.discount).toBeCloseTo(v.price * 0.1, 2);
    expect((await db()).coupons.find((c) => c.code === "UPSA10")!.usageCount).toBe(before + 1);
  });

  it("rejects expired coupons", async () => {
    const { p, v } = await firstInStock();
    await expect(placeOrder(checkout(p.id, v.id, 1, { couponCode: "WORKERSDAY30" }))).rejects.toThrow(/can't be applied/);
  });
});

describe("order lifecycle", () => {
  it("enforces transitions and restocks on cancel", async () => {
    const { p, v } = await firstInStock();
    const order = await placeOrder(checkout(p.id, v.id, 1));
    await expect(updateOrderStatus(order.id, "delivered", staff)).rejects.toThrow(/Can't move/);
    await updateOrderStatus(order.id, "cancelled", staff, "Customer changed mind");
    expect((await db()).products.find((x) => x.id === p.id)!.variants[0].stock).toBe(v.stock);
    expect((await db()).audit[0]).toMatchObject({ action: "order.status", detail: "cancelled" });
  });
});

describe("trackOrder", () => {
  it("requires the matching phone number (either format)", async () => {
    const { p, v } = await firstInStock();
    const order = await placeOrder(checkout(p.id, v.id));
    await expect(trackOrder(order.number, "+233241112233")).resolves.toMatchObject({ number: order.number });
    await expect(trackOrder(order.number, "0200000000")).rejects.toThrow(/not found/);
  });
});
