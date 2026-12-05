import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutSuccessPage } from "@/components/checkout/CheckoutSuccessPage";
import { getOrderByNumber } from "@/server/services/orders";

export const metadata: Metadata = { title: "Order placed", robots: { index: false } };

type Props = { searchParams: Promise<{ order?: string }> };

export default async function CheckoutSuccessRoute({ searchParams }: Props) {
  const { order: number } = await searchParams;
  const order = number ? await getOrderByNumber(number) : undefined;
  if (!order) notFound();
  return <CheckoutSuccessPage order={order} />;
}
