import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { multiplyMoney, sumMoney } from "@/lib/money";
import type { Coupon } from "@/lib/types";

/** Coupon as validated by the server (display + preview only). */
export type AppliedCoupon = Pick<Coupon, "code" | "description" | "type" | "value" | "minSubtotal">;

export const asCoupon = (c?: AppliedCoupon): Coupon | undefined =>
  c ? { ...c, active: true, usageCount: 0 } : undefined;

/**
 * Client cart. Prices here are for display only — the server re-prices every
 * line from the catalogue at checkout, so a tampered cart can't change totals.
 */
export type CartLine = {
  key: string;
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  variantLabel: string;
  color?: string;
  image: string;
  unitPrice: number;
  quantity: number;
};

export const MAX_QTY = 10;
export const lineKey = (variantId: string, color?: string) => `${variantId}::${color ?? ""}`;

type CartState = {
  lines: CartLine[];
  coupon?: AppliedCoupon;
  add: (line: Omit<CartLine, "key" | "quantity">, qty?: number) => void;
  setQuantity: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  setCoupon: (coupon?: AppliedCoupon) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (line, qty = 1) =>
        set((s) => {
          const key = lineKey(line.variantId, line.color);
          const existing = s.lines.find((l) => l.key === key);
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                l.key === key ? { ...l, ...line, quantity: Math.min(MAX_QTY, l.quantity + qty) } : l,
              ),
            };
          }
          return { lines: [...s.lines, { ...line, key, quantity: Math.min(MAX_QTY, qty) }] };
        }),
      setQuantity: (key, qty) =>
        set((s) => ({
          lines:
            qty <= 0
              ? s.lines.filter((l) => l.key !== key)
              : s.lines.map((l) => (l.key === key ? { ...l, quantity: Math.min(MAX_QTY, qty) } : l)),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [], coupon: undefined }),
      setCoupon: (coupon) => set({ coupon }),
    }),
    {
      name: "ta-cart-v1",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0);
export const cartSubtotal = (lines: CartLine[]) =>
  sumMoney(lines.map((l) => multiplyMoney(l.unitPrice, l.quantity)));
