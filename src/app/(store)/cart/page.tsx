import type { Metadata } from "next";
import { CartPage } from "@/components/cart/CartPage";

export const metadata: Metadata = { title: "Shopping Cart", description: "Review items in your cart and proceed to checkout." };

export default function CartRoute() {
  return <CartPage />;
}
