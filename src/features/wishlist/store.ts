import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ProductCardDTO } from "@/lib/types";

type WishlistState = {
  items: ProductCardDTO[];
  toggle: (p: ProductCardDTO) => boolean;
  remove: (id: string) => void;
  has: (id: string) => boolean;
};

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (p) => {
        const exists = get().items.some((i) => i.id === p.id);
        set({ items: exists ? get().items.filter((i) => i.id !== p.id) : [p, ...get().items] });
        return !exists;
      },
      remove: (id) => set({ items: get().items.filter((i) => i.id !== id) }),
      has: (id) => get().items.some((i) => i.id === id),
    }),
    { name: "ta-wishlist-v1", storage: createJSONStorage(() => localStorage), skipHydration: true },
  ),
);
