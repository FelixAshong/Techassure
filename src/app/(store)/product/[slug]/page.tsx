import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailPage } from "@/components/product/ProductDetailPage";
import { photoFits } from "@/server/services/photo-fit";
import { ProductReviews } from "@/components/product/ProductReviews";
import { CONDITIONS } from "@/lib/types";
import { getBundle, getProductBySlug, leadImage, getRelated, primaryVariant, queryProducts, toCard } from "@/server/services/catalog";
import { approvedReviews } from "@/server/services/reviews";
import { getSettings } from "@/server/services/settings";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await queryProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return { title: "Product not found" };
  return {
    title: `${product.name} (${CONDITIONS[product.condition]})`,
    description: product.summary,
    openGraph: { title: product.name, description: product.summary, images: [leadImage(product)] },
    alternates: { canonical: `/product/${product.slug}` },
  };
}

export default async function ProductRoute({ params }: PageProps) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();
  const card = toCard(product);
  const v = primaryVariant(product);
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  // Product structured data for rich results.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: { "@type": "Brand", name: product.brand },
    image: product.images.map((i) => `${site}${i}`),
    description: product.summary,
    sku: v.sku,
    itemCondition:
      product.condition === "new" ? "https://schema.org/NewCondition" : product.condition === "refurbished" ? "https://schema.org/RefurbishedCondition" : "https://schema.org/UsedCondition",
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "GHS",
      lowPrice: Math.min(...product.variants.map((x) => x.price)),
      highPrice: Math.max(...product.variants.map((x) => x.price)),
      availability: card.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    ...(product.reviewCount
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviewCount } }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ProductDetailPage
        product={product}
        card={card}
        related={await getRelated(product)}
        bundle={await getBundle(product)}
        photoFits={await photoFits(product.images)}
        delivery={(await getSettings()).delivery}
        reviews={
          <ProductReviews
            slug={product.slug}
            reviews={(await approvedReviews(product.id)).map(({ userId: _u, ...r }) => (void _u, r))}
          />
        }
      />
    </>
  );
}
