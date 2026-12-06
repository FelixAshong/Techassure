import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { quote } from "@/lib/pricing";
import type { PublicUser } from "@/lib/types";
import { migrate } from "@/server/db/migrations";
import { db, resetStoreCache, transact } from "@/server/db/store";
import { placeOrder, recordInStoreSale, updateOrderStatus } from "@/server/services/orders";
import { moderateReview, submitReview } from "@/server/services/reviews";
import { updateSettings } from "@/server/services/settings";
import { authenticate, requestPasswordReset, resetPassword, updateUserAccess } from "@/server/services/users";

const dir = mkdtempSync(path.join(tmpdir(), "ta-feat-"));
process.env.DATA_DIR = dir;
afterAll(() => rmSync(dir, { recursive: true, force: true }));
beforeEach(() => {
  rmSync(path.join(dir, "db.json"), { force: true });
  resetStoreCache();
});

const admin: PublicUser = { id: "u_admin", name: "Store Admin", email: "admin@techassure.local", role: "admin", createdAt: "" };
const customer: PublicUser = { id: "u_ama", name: "Ama Owusu", email: "ama@example.com", role: "customer", createdAt: "" };

async function stocked() {
  const p = (await db()).products.find((x) => x.status === "active" && x.variants[0].stock >= 3)!;
  return { p, v: p.variants[0] };
}

describe("in-store sales", () => {
  it("records a paid, handed-over sale and deducts stock without notifying", async () => {
    const { p, v } = await stocked();
    const before = (await db()).outbox.length;
    const o = await recordInStoreSale(
      { customer: { name: "Walk In", phone: "0244000000", email: undefined }, lines: [{ productId: p.id, variantId: v.id, quantity: 2 }], payment: { method: "cod" } },
      admin,
    );
    expect(o).toMatchObject({ channel: "in_store", status: "delivered", total: v.price * 2, deliveryFee: 0 });
    expect(o.payment.status).toBe("paid");
    expect((await db()).products.find((x) => x.id === p.id)!.variants[0].stock).toBe(v.stock - 2);
    expect((await db()).outbox.length).toBe(before);
  });
});

describe("notifications", () => {
  it("queues SMS on order placement and status change", async () => {
    const { p, v } = await stocked();
    const o = await placeOrder({
      customer: { name: "Kofi B", phone: "0245556666", email: undefined },
      lines: [{ productId: p.id, variantId: v.id, quantity: 1 }],
      delivery: { method: "pickup" },
      payment: { method: "cod" },
    });
    await updateOrderStatus(o.id, "confirmed", admin);
    const sent = (await db()).outbox.filter((m) => m.to === "0245556666").map((m) => m.template);
    expect(sent).toEqual(["order.confirmed", "order.placed"]);
  });
});

describe("reviews", () => {
  it("only counts approved reviews and blocks duplicates", async () => {
    const { p } = await stocked();
    const r = await submitReview(p.id, customer, { rating: 4, title: "Great phone", body: "Battery lasts all day." });
    expect((await db()).products.find((x) => x.id === p.id)!.reviewCount).toBe(0);
    await moderateReview(r.id, "approved", admin);
    expect((await db()).products.find((x) => x.id === p.id)).toMatchObject({ reviewCount: 1, rating: 4 });
    await expect(submitReview(p.id, customer, { rating: 5, title: "Again", body: "Trying twice here." })).rejects.toThrow(/already/);
  });
});

describe("settings", () => {
  it("drives delivery fees used at checkout", async () => {
    const s = (await db()).settings;
    await updateSettings({ ...s, delivery: { ...s.delivery, fees: { ...s.delivery.fees, Ashanti: 55 } } }, admin);
    const cfg = (await db()).settings.delivery;
    expect(quote([{ unitPrice: 100, quantity: 1 }], { method: "delivery", region: "Ashanti" }, null, cfg).deliveryFee).toBe(55);
  });
});

describe("account security", () => {
  it("resets a password with a single-use token", async () => {
    await requestPasswordReset("ama@example.com");
    const link = (await db()).outbox.find((m) => m.template === "auth.reset")!.body;
    const token = new URL(link.split(": ").at(-1)!).searchParams.get("token")!;
    await resetPassword(token, "NewPass123");
    await expect(authenticate({ email: "ama@example.com", password: "NewPass123" })).resolves.toMatchObject({ id: "u_ama" });
    await expect(resetPassword(token, "Another123")).rejects.toThrow(/invalid or has expired/);
  });

  it("does nothing for unknown emails (no enumeration)", async () => {
    await requestPasswordReset("nobody@example.com");
    expect((await db()).outbox.some((m) => m.to === "nobody@example.com")).toBe(false);
  });

  it("blocks disabled users and protects the last admin", async () => {
    await updateUserAccess("u_ama", { disabled: true }, admin);
    await expect(authenticate({ email: "ama@example.com", password: process.env.SEED_CUSTOMER_PASSWORD || "Customer-2026!" })).rejects.toThrow(/disabled/);
    await transact((d) => d.users.filter((u) => u.id !== "u_admin" && u.role === "admin").forEach((u) => (u.role = "staff")));
    const other: PublicUser = { ...admin, id: "someone-else" };
    await expect(updateUserAccess("u_admin", { role: "staff" }, other)).rejects.toThrow(/active admin/);
  });
});

describe("migrations", () => {
  it("upgrades a v1 database without losing data", () => {
    const v1 = { version: 1, products: [], users: [], swaps: [], coupons: [], subscribers: [], audit: [], counters: { order: 1, swap: 1 }, orders: [{ id: "o1" }] };
    const v2 = migrate(v1 as never)!;
    expect(v2.version).toBe(9);
    expect(v2.orders[0]).toMatchObject({ id: "o1", channel: "online" });
    expect(v2.settings.delivery.fees.default).toBeGreaterThan(0);
    expect(v2.reviews).toEqual([]);
  });

  it("adds new catalogue products (iPhone 12 Pro Max) to a v7 database, leaving existing ones as edited", () => {
    const kept = { id: "p_iphone-14", slug: "iphone-14", name: "iPhone 14", status: "active", variants: [], price: "edited" };
    const v8 = migrate({ version: 7, products: [kept] } as never)!;
    const bySlug = new Map(v8.products.map((p) => [p.slug, p]));
    expect(bySlug.get("iphone-14")).toEqual(kept);
    expect(bySlug.get("iphone-12-pro-max")).toMatchObject({ images: [], cardImage: "/images/products/iphone-12-pro-max-colours.png", warrantyMonths: 12 });
  });

  it("gives listed phones and iPads SIM, lock and connectivity options in v9, leaving others alone", () => {
    const v = (label: string) => ({ id: label, label, price: 1, stock: 1, sku: "x" });
    const products = [
      { id: "p_iphone-12", slug: "iphone-12", name: "iPhone 12", status: "active", variants: [v("128GB")], price: "edited" },
      { id: "p_iphone-14", slug: "iphone-14", name: "iPhone 14", status: "active", variants: [v("128GB")] },
    ];
    const v9 = migrate({ version: 8, products } as never)!;
    const [twelve, fourteen] = v9.products;
    expect(twelve.variants.map((x) => x.label)).toContain("128GB · Locked");
    expect(twelve).toMatchObject({ price: "edited" }); // only the variants change
    expect(fourteen.variants.map((x) => x.label)).toEqual(["128GB"]);
  });

  it("gives '+' models their own slug and ids instead of sharing the base model's", () => {
    const variant = (id: string) => ({ id, label: "12GB / 256GB", price: 1, stock: 1, sku: "x" });
    const v2 = {
      version: 2,
      products: [
        { id: "p_samsung-galaxy-s25", slug: "samsung-galaxy-s25", name: "Samsung Galaxy S25+", variants: [variant("samsung-galaxy-s25--12gb-256gb")] },
        { id: "p_samsung-galaxy-s25", slug: "samsung-galaxy-s25", name: "Samsung Galaxy S25", variants: [variant("samsung-galaxy-s25--12gb-256gb")] },
      ],
    };
    const [plus, base] = migrate(v2 as never)!.products;
    expect(plus).toMatchObject({ slug: "samsung-galaxy-s25-plus", id: "p_samsung-galaxy-s25-plus" });
    expect(plus.variants[0].id).toBe("samsung-galaxy-s25-plus--12gb-256gb");
    expect(base).toMatchObject({ slug: "samsung-galaxy-s25", id: "p_samsung-galaxy-s25" });
  });

  it("adds the Instagram catalogue to an existing v3 database and archives replaced models", () => {
    const old = { id: "p_macbook-pro-14-m4", slug: "macbook-pro-14-m4", name: 'MacBook Pro 14" M4', status: "active", variants: [] };
    const kept = { id: "p_iphone-17-pro-max", slug: "iphone-17-pro-max", name: "iPhone 17 Pro Max", status: "active", variants: [], price: "edited" };
    const v4 = migrate({ version: 3, products: [old, kept] } as never)!;
    const bySlug = new Map(v4.products.map((p) => [p.slug, p]));
    expect(bySlug.get("macbook-pro-14-m4")?.status).toBe("archived");
    expect(bySlug.get("iphone-17-pro-max")).toMatchObject({ price: "edited" }); // existing edits untouched
    expect(bySlug.get("iphone-18-pro-max")?.variants[0]).toMatchObject({ price: 17999, compareAtPrice: 19500 });
    expect(bySlug.has("playstation-5-slim")).toBe(true);
    expect(new Set(v4.products.map((p) => p.slug)).size).toBe(v4.products.length);
  });

  it("moves product photos to /images/products/", () => {
    const v5 = migrate({ version: 4, products: [{ slug: "x", images: ["/images/catalog/a.png", "/images/flyers/b.png"] }] } as never)!;
    expect(v5.products[0].images).toEqual(["/images/products/a.png", "/images/flyers/b.png"]);
  });

  it("seeds every product with a unique slug and id", async () => {
    const products = (await db()).products;
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
  });
});

describe("store consistency across workers", () => {
  it("sees writes made by another worker and never loses updates", async () => {
    const { writeFileSync, readFileSync } = await import("node:fs");
    await db(); // warm this worker's cache
    // Simulate another worker committing a change directly to the file.
    const file = path.join(dir, "db.json");
    const other = JSON.parse(readFileSync(file, "utf8"));
    other.subscribers.unshift({ email: "other-worker@example.com", createdAt: new Date().toISOString() });
    await new Promise((r) => setTimeout(r, 5)); // ensure a new mtime
    writeFileSync(file, JSON.stringify(other));
    expect((await db()).subscribers[0].email).toBe("other-worker@example.com");
    // A write from this worker must build on the other worker's change.
    await transact((d) => void d.subscribers.unshift({ email: "this-worker@example.com", createdAt: "" }));
    const emails = JSON.parse(readFileSync(file, "utf8")).subscribers.map((x: { email: string }) => x.email);
    expect(emails.slice(0, 2)).toEqual(["this-worker@example.com", "other-worker@example.com"]);
  });

  it("serialises concurrent transactions without lost updates", async () => {
    const before = (await db()).counters.swap;
    await Promise.all(Array.from({ length: 20 }, () => transact((d) => void (d.counters.swap += 1))));
    expect((await db()).counters.swap).toBe(before + 20);
  });
});
