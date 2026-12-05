"use client";

import type { ProductCardDTO } from "@/lib/types";
import { useCart } from "./cart/store";
import { useCompare } from "./compare/store";
import { toast } from "./toast/store";
import { useWishlist } from "./wishlist/store";

/** One place for the add-to-cart / wishlist / compare behaviour every product surface shares. */
export function useProductActions(p: ProductCardDTO) {
  const add = useCart((s) => s.add);
  const inWishlist = useWishlist((s) => s.items.some((i) => i.id === p.id));
  const toggleWish = useWishlist((s) => s.toggle);
  const inCompare = useCompare((s) => s.slugs.includes(p.slug));
  const toggleCompare = useCompare((s) => s.toggle);

  return {
    inWishlist,
    inCompare,
    addToCart(opts?: { variantId: string; variantLabel: string; price: number; color?: string; qty?: number }) {
      if (!p.inStock) {
        toast({ title: "Sold out", description: "Call us — we can source it for you.", tone: "error" });
        return;
      }
      add(
        {
          productId: p.id,
          variantId: opts?.variantId ?? p.defaultVariantId,
          variantLabel: opts?.variantLabel ?? p.defaultVariantLabel,
          color: opts?.color ?? p.defaultColor,
          slug: p.slug,
          name: p.title,
          image: p.image,
          unitPrice: opts?.price ?? p.price,
        },
        opts?.qty ?? 1,
      );
      toast({ title: "Added to cart", description: p.title, action: { label: "View cart", href: "/cart" } });
    },
    toggleWishlist() {
      const added = toggleWish(p);
      toast({ title: added ? "Saved to wishlist" : "Removed from wishlist", description: p.title, tone: "info" });
    },
    toggleCompare() {
      const r = toggleCompare(p.slug);
      toast(
        r === "full"
          ? { title: "Compare is full", description: "Remove a product to add another (max 4).", tone: "error" }
          : { title: r === "added" ? "Added to compare" : "Removed from compare", description: p.title, tone: "info", action: r === "added" ? { label: "Compare", href: "/compare" } : undefined },
      );
    },
  };
}
