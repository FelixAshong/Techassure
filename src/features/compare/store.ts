import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const MAX_COMPARE = 4;

type CompareState = {
  slugs: string[];
  /** Returns false when the list is full. */
  toggle: (slug: string) => "added" | "removed" | "full";
  remove: (slug: string) => void;
  clear: () => void;
};

export const useCompare = create<CompareState>()(
  persist(
    (set, get) => ({
      slugs: [],
      toggle: (slug) => {
        const { slugs } = get();
        if (slugs.includes(slug)) {
          set({ slugs: slugs.filter((s) => s !== slug) });
          return "removed";
        }
        if (slugs.length >= MAX_COMPARE) return "full";
        set({ slugs: [...slugs, slug] });
        return "added";
      },
      remove: (slug) => set({ slugs: get().slugs.filter((s) => s !== slug) }),
      clear: () => set({ slugs: [] }),
    }),
    { name: "ta-compare-v1", storage: createJSONStorage(() => localStorage), skipHydration: true },
  ),
);
