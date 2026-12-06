"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Handshake,
  Headphones,
  Heart,
  Home,
  Medal,
  Minus,
  Plus,
  RefreshCcw,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { usePurchase } from "@/features/use-purchase";
import { formatGHS as formatPrice, percentOff } from "@/lib/money";
import { STORE } from "@/lib/store-info";
import { CATEGORIES, CONDITIONS, type DeliveryConfig, type Product, type ProductCardDTO } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import styles from "./ProductDetailPage.module.css";

const TABS = [
  { id: "description", label: "Description" },
  { id: "specification", label: "Specification" },
  { id: "delivery", label: "Delivery & warranty" },
  { id: "reviews", label: "Reviews" },
] as const;
type TabId = (typeof TABS)[number]["id"];

type Props = {
  product: Product;
  card: ProductCardDTO;
  related: ProductCardDTO[];
  delivery: DeliveryConfig;
  reviews: React.ReactNode;
};

const pad = (n: number) => String(n).padStart(2, "0");

export function ProductDetailPage({ product, card, related, delivery, reviews }: Props) {
  const [activeImage, setActiveImage] = useState(0);
  const [tab, setTab] = useState<TabId>("description");
  const p = usePurchase(product, card);
  const gallery = product.images;
  const discount = percentOff(p.variant.price, p.variant.compareAtPrice);
  const category = CATEGORIES.find((c) => c.slug === product.category);
  const shareUrl = `https://wa.me/?text=${encodeURIComponent(`${product.name} at ${STORE.name}`)}`;

  const features = [
    { icon: Medal, label: product.warrantyMonths ? `${product.warrantyMonths}-month warranty` : "Tested & inspected" },
    { icon: Truck, label: `Free Accra delivery over ${formatPrice(delivery.freeThreshold)}` },
    { icon: RefreshCcw, label: "Swap your old device towards this one" },
    { icon: Handshake, label: "Inspect before you pay on pickup" },
    { icon: Headphones, label: `Call / WhatsApp ${STORE.phoneDisplay}` },
    { icon: CreditCard, label: "MoMo, card, bank or cash" },
  ];

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <div className={`container ${styles.breadcrumbInner}`}>
          <Link href="/" className={styles.crumb}>
            <Home size={18} />
            Home
          </Link>
          <ChevronRight size={12} />
          <Link href="/shop" className={styles.crumb}>
            Shop
          </Link>
          {category && (
            <>
              <ChevronRight size={12} />
              <Link href={`/shop?category=${category.slug}`} className={styles.crumb}>
                {category.name}
              </Link>
            </>
          )}
          <ChevronRight size={12} />
          <span className={styles.crumbActive}>{product.name}</span>
        </div>
      </nav>

      <div className={`container ${styles.content}`}>
        <section className={styles.hero}>
          <div className={styles.gallery}>
            <div className={styles.mainImage}>
              <div className={styles.imageStage}>
                <Image
                  src={gallery[activeImage] ?? gallery[0]}
                  alt={`${product.name}${p.color ? ` — ${p.color}` : ""}`}
                  fill
                  sizes="(max-width: 900px) 90vw, 520px"
                  priority
                />
              </div>
            </div>
            {gallery.length > 1 && (
              <div className={styles.thumbsRow}>
                <button
                  type="button"
                  className={styles.thumbNav}
                  aria-label="Previous image"
                  onClick={() => setActiveImage((i) => (i - 1 + gallery.length) % gallery.length)}
                >
                  <ChevronLeft size={18} />
                </button>
                <div className={styles.thumbs}>
                  {gallery.map((src, index) => (
                    <button
                      key={src}
                      type="button"
                      className={`${styles.thumb} ${index === activeImage ? styles.thumbActive : ""}`}
                      onClick={() => setActiveImage(index)}
                      aria-label={`View image ${index + 1}`}
                    >
                      <div className={styles.thumbStage}>
                        <Image src={src} alt="" fill sizes="72px" />
                      </div>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={styles.thumbNav}
                  aria-label="Next image"
                  onClick={() => setActiveImage((i) => (i + 1) % gallery.length)}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>

          <div className={styles.detail}>
            <div className={styles.heading}>
              {product.rating > 0 && (
                <div className={styles.rating}>
                  <div className={styles.stars} aria-hidden>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={20} fill={i < Math.round(product.rating) ? "#EBC80C" : "none"} color="#EBC80C" />
                    ))}
                  </div>
                  <span className={styles.ratingLabel}>{product.rating.toFixed(1)} Star Rating</span>
                  <span className={styles.ratingCount}>({product.reviewCount.toLocaleString("en-GH")} reviews)</span>
                </div>
              )}
              <h1 className={styles.title}>{product.name}</h1>
              <div className={styles.meta}>
                <p>
                  <span>SKU:</span> <strong>{p.variant.sku}</strong>
                </p>
                <p>
                  <span>Availability:</span>{" "}
                  <strong className={styles.inStock}>
                    {p.inStock ? (p.variant.stock <= 3 ? `Only ${p.variant.stock} left` : "In Stock") : "Out of Stock"}
                  </strong>
                </p>
                <p>
                  <span>Brand:</span> <strong>{product.brand}</strong>
                </p>
                <p>
                  <span>Condition:</span> <strong>{CONDITIONS[product.condition]}</strong>
                </p>
              </div>
            </div>

            <div className={styles.prices}>
              <span className={styles.price}>{formatPrice(p.variant.price)}</span>
              {p.variant.compareAtPrice && <span className={styles.priceOld}>{formatPrice(p.variant.compareAtPrice)}</span>}
              {discount !== undefined && <span className={styles.offBadge}>{discount}% OFF</span>}
            </div>
            {product.summary && <p>{product.summary}</p>}

            <div className={styles.divider} />

            <div className={styles.options}>
              <div className={styles.option}>
                <span className={styles.optionLabel}>{category?.option ?? "Option"}</span>
                <div className={styles.variantChips} role="radiogroup" aria-label="Choose an option">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      role="radio"
                      aria-checked={v.id === p.variant.id}
                      disabled={v.stock === 0}
                      className={`${styles.variantChip} ${v.id === p.variant.id ? styles.variantChipActive : ""}`}
                      onClick={() => p.selectVariant(v.id)}
                    >
                      <strong>{v.label}</strong>
                      <span>{v.stock === 0 ? "Sold out" : formatPrice(v.price)}</span>
                    </button>
                  ))}
                </div>
              </div>
              {product.colors.length > 0 && (
                <div className={styles.option}>
                  <span className={styles.optionLabel}>
                    Colour: <strong>{p.color}</strong>
                  </span>
                  <div className={styles.variantChips} role="radiogroup" aria-label="Choose a colour">
                    {product.colors.map((c) => (
                      <button
                        key={c}
                        type="button"
                        role="radio"
                        aria-checked={c === p.color}
                        className={`${styles.variantChip} ${c === p.color ? styles.variantChipActive : ""}`}
                        onClick={() => {
                          p.setColor(c);
                          // show that colour's photo when the gallery has one (e.g. ".../iphone-18-pro-max-glacier-blue-pair.png")
                          const shot = gallery.findIndex((src) => src.includes(`-${c.toLowerCase().replace(/\s+/g, "-")}`));
                          if (shot >= 0) setActiveImage(shot);
                        }}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className={styles.ctaRow}>
              <div className={styles.qty}>
                <button type="button" aria-label="Decrease quantity" onClick={() => p.setQty(p.qty - 1)}>
                  <Minus size={16} />
                </button>
                <span>{pad(p.qty)}</span>
                <button type="button" aria-label="Increase quantity" onClick={() => p.setQty(p.qty + 1)}>
                  <Plus size={16} />
                </button>
              </div>
              <button type="button" className={styles.addCart} onClick={p.add} disabled={!p.inStock}>
                {p.inStock ? "Add to bag" : "Sold out"}
                <ShoppingBag size={22} />
              </button>
              <button type="button" className={styles.buyNow} onClick={p.buyNow} disabled={!p.inStock}>
                Buy now
              </button>
            </div>

            <div className={styles.utilityRow}>
              <div className={styles.utilityLinks}>
                <button type="button" onClick={p.toggleWishlist} aria-pressed={p.inWishlist}>
                  <Heart size={18} fill={p.inWishlist ? "currentColor" : "none"} /> {p.inWishlist ? "Saved" : "Add to Wishlist"}
                </button>
                <button type="button" onClick={p.toggleCompare} aria-pressed={p.inCompare}>
                  <ArrowLeftRight size={18} /> {p.inCompare ? "In Compare" : "Add to Compare"}
                </button>
                <Link href={`/swap?for=${product.slug}`}>
                  <RefreshCcw size={18} /> Swap my device for this
                </Link>
              </div>
              <div className={styles.share}>
                <a href={shareUrl} target="_blank" rel="noopener noreferrer">
                  Share on WhatsApp
                </a>
              </div>
            </div>

            <div className={styles.safeCheckout}>
              <span>Secure checkout</span>
              <div className={styles.payMarks} aria-hidden>
                {["MTN MoMo", "Telecel Cash", "Visa", "Mastercard", "Bank transfer"].map((name) => (
                  <span key={name} className={styles.payMark}>
                    {name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className={styles.info}>
          <div className={styles.tabs} role="tablist" aria-label="Product information">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className={tab === item.id ? styles.tabActive : styles.tab}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className={styles.infoBody} role="tabpanel">
            {tab === "description" && (
              <div className={styles.infoGrid}>
                <div className={styles.infoCol}>
                  <h2>Description</h2>
                  {/* The portal's rule: a blank line starts a new paragraph. */}
                  {product.description
                    .split(/\n\s*\n/)
                    .map((para) => para.trim())
                    .filter(Boolean)
                    .map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                </div>
                <div className={styles.infoCol}>
                  <h2>Why buy from us</h2>
                  <ul className={styles.featureList}>
                    {features.map(({ icon: Icon, label }) => (
                      <li key={label}>
                        <Icon size={22} aria-hidden />
                        <span>{label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            {tab === "specification" && (
              <div className={styles.infoCol}>
                <h2>Specification</h2>
                <ul className={styles.shippingList}>
                  <li>
                    <strong>Brand:</strong> {product.brand}
                  </li>
                  <li>
                    <strong>Condition:</strong> {CONDITIONS[product.condition]}
                  </li>
                  {Object.entries(product.specs).map(([k, v]) => (
                    <li key={k}>
                      <strong>{k}:</strong> {v}
                    </li>
                  ))}
                  {product.colors.length > 0 && (
                    <li>
                      <strong>Colours:</strong> {product.colors.join(", ")}
                    </li>
                  )}
                </ul>
              </div>
            )}
            {tab === "reviews" && (
              <div className={styles.infoCol}>
                <h2>Customer reviews{product.reviewCount ? ` (${product.reviewCount})` : ""}</h2>
                {reviews}
              </div>
            )}
            {tab === "delivery" && (
              <div className={styles.infoCol}>
                <h2>Delivery &amp; warranty</h2>
                <ul className={styles.shippingList}>
                  {STORE.branches.map((b) => (
                    <li key={b.city}>
                      <strong>Pickup in {b.city}:</strong> Free — {b.place} ({STORE.hours})
                    </li>
                  ))}
                  <li>
                    <strong>Greater Accra:</strong> {formatPrice(delivery.fees["Greater Accra"])}, same/next day — free over{" "}
                    {formatPrice(delivery.freeThreshold)}
                  </li>
                  <li>
                    <strong>Other regions:</strong> {formatPrice(delivery.fees.default)} via courier, 1–3 days
                  </li>
                  <li>
                    <strong>Warranty:</strong>{" "}
                    {product.warrantyMonths
                      ? `${product.warrantyMonths} months against manufacturing faults`
                      : "Tested before sale; 7-day fault return"}
                  </li>
                </ul>
              </div>
            )}
          </div>
        </section>

        {related.length > 0 && (
          <section className={styles.related}>
            <div className={styles.relatedCol}>
              <h3>You may also like</h3>
              <div className={styles.relatedItems}>
                {related.map((item) => (
                  <ProductCard key={item.id} product={item} variant="compact" />
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
