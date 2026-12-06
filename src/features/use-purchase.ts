"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { openingColor } from "@/lib/product";
import type { Product, ProductCardDTO } from "@/lib/types";
import { MAX_QTY } from "./cart/store";
import { useProductActions } from "./product-actions";

/** Variant / colour / quantity selection shared by the product page and quick view. */
export function usePurchase(product: Product, card: ProductCardDTO) {
  const router = useRouter();
  const actions = useProductActions(card);
  const firstAvailable = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const [variantId, setVariantId] = useState(card.defaultVariantId ?? firstAvailable.id);
  const [color, setColor] = useState<string | undefined>(() => openingColor(product));
  const [qty, setQty] = useState(1);

  const variant = product.variants.find((v) => v.id === variantId) ?? firstAvailable;
  const maxQty = Math.min(MAX_QTY, variant.stock);
  const add = () =>
    actions.addToCart({ variantId: variant.id, variantLabel: variant.label, price: variant.price, color, qty });

  return {
    ...actions,
    variant,
    color,
    qty,
    maxQty,
    inStock: variant.stock > 0,
    selectVariant: (id: string) => {
      setVariantId(id);
      setQty(1);
    },
    setColor,
    setQty: (n: number) => setQty(Math.max(1, Math.min(maxQty || 1, n))),
    add,
    buyNow: () => {
      add();
      router.push("/checkout");
    },
  };
}
