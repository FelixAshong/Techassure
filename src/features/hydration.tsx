"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useCart } from "./cart/store";
import { useCompare } from "./compare/store";
import { useWishlist } from "./wishlist/store";

const persisted = [useCart, useWishlist, useCompare];

/** Rehydrates persisted stores after mount, avoiding SSR/CSR markup mismatches. */
export function StoreHydrator() {
  useEffect(() => {
    for (const s of persisted) void s.persist.rehydrate();
  }, []);
  return null;
}

const subscribe = (cb: () => void) => {
  const unsubs = persisted.map((s) => s.persist.onFinishHydration(cb));
  return () => unsubs.forEach((u) => u());
};
const snapshot = () => persisted.every((s) => s.persist.hasHydrated());

/** True once local cart/wishlist/compare data has loaded on the client. */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, snapshot, () => false);
}
