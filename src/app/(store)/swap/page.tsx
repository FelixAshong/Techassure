import type { Metadata } from "next";
import { SwapForm } from "@/components/swap/SwapForm";
import { getProductBySlug, primaryVariant } from "@/server/services/catalog";

export const metadata: Metadata = {
  title: "Swap or sell your phone",
  description: "Trade in your iPhone, Samsung or MacBook at techassure, UPSA. Instant estimate, free inspection, top up with MoMo.",
};

type Props = { searchParams: Promise<{ for?: string }> };

export default async function SwapRoute({ searchParams }: Props) {
  const slug = (await searchParams).for;
  const product = slug ? await getProductBySlug(slug) : undefined;
  return (
    <SwapForm
      target={product ? { slug: product.slug, id: product.id, name: product.name, price: primaryVariant(product).price } : null}
    />
  );
}
