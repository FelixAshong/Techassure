import { describe, expect, it } from "vitest";
import type { ProductVariant } from "@/lib/types";
import { optionRows, variantFor } from "@/lib/variant-options";

const v = (label: string, stock = 1): ProductVariant => ({ id: label, label, price: 1, stock, sku: label });

describe("variant options", () => {
  const phone = [v("256GB · eSIM · Unlocked"), v("256GB · Physical SIM · Unlocked"), v("256GB · eSIM · Locked"), v("512GB · eSIM · Unlocked")];

  it("makes one named row per option position", () => {
    expect(optionRows(phone, "Storage")).toEqual([
      { name: "Storage", values: ["256GB", "512GB"] },
      { name: "SIM", values: ["eSIM", "Physical SIM"] },
      { name: "Network", values: ["Unlocked", "Locked"] },
    ]);
    expect(optionRows([v("128GB · Wi-Fi only"), v("128GB · Wi-Fi + Cellular")], "Storage")[1].name).toBe("Connectivity");
    expect(optionRows([v("12GB / 256GB")], "Storage")).toEqual([{ name: "Storage", values: ["12GB / 256GB"] }]);
  });

  it("keeps the other choices when switching one, and prefers what is in stock", () => {
    expect(variantFor(phone, phone[0], 2, "Locked")?.label).toBe("256GB · eSIM · Locked");
    expect(variantFor(phone, phone[1], 0, "512GB")?.label).toBe("512GB · eSIM · Unlocked"); // no 512GB Physical SIM
    const soldOut = [v("128GB · Unlocked", 0), v("128GB · Locked"), v("256GB · Unlocked")];
    expect(variantFor(soldOut, soldOut[2], 0, "128GB")?.label).toBe("128GB · Locked");
  });
});

describe("leading variant", () => {
  it("leads with the cheapest unlocked version in stock, falling back to a locked one", async () => {
    const { primaryVariant } = await import("@/lib/product");
    const p = (variants: ProductVariant[]) => ({ variants }) as never;
    const priced = (label: string, price: number, stock = 1) => ({ ...v(label, stock), price });
    expect(primaryVariant(p([priced("128GB · Locked", 2500), priced("128GB · Unlocked", 2950)])).label).toBe("128GB · Unlocked");
    expect(primaryVariant(p([priced("128GB · Locked", 2500), priced("128GB · Unlocked", 2950, 0)])).label).toBe("128GB · Locked");
    expect(primaryVariant(p([priced("256GB", 900), priced("128GB", 800)])).label).toBe("128GB");
  });
});

describe("trade-in device questions", () => {
  it("asks phones about SIM and network, tablets about connectivity, laptops nothing", async () => {
    const { deviceQuestions } = await import("@/lib/trade-in");
    expect(deviceQuestions("iPhone 13").map((q) => q.key)).toEqual(["sim", "network"]);
    expect(deviceQuestions("iPad 10th Gen").map((q) => q.key)).toEqual(["connectivity"]);
    expect(deviceQuestions("MacBook Air M2")).toEqual([]);
  });

  it("values a locked phone lower and accepts only known answers", async () => {
    const { estimateTradeIn } = await import("@/lib/trade-in");
    const { swapSchema } = await import("@/lib/schemas");
    const base = { model: "iPhone 13", storage: "128GB", grade: "mint" as const, issues: [] };
    const unlocked = estimateTradeIn({ ...base, options: { network: "Unlocked" } })!;
    const locked = estimateTradeIn({ ...base, options: { network: "Locked" } })!;
    expect(locked.max).toBeLessThan(unlocked.max);
    const swap = (options: unknown) =>
      swapSchema.safeParse({ type: "swap", customer: { name: "Ama", phone: "0241234567" }, device: { ...base, options } }).success;
    expect(swap({ sim: "eSIM only", network: "Locked" })).toBe(true);
    expect(swap({ network: "Maybe" })).toBe(false);
    expect(swap({ colour: "Red" })).toBe(false);
  });
});
