"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeftRight, Camera, ChevronLeft, ChevronRight, Heart, Minus, Plus, ShoppingBag, Star, X } from "lucide-react";
import { api } from "@/features/api";
import { usePurchase } from "@/features/use-purchase";
import { formatGHS as formatPrice, percentOff } from "@/lib/money";
import { CATEGORIES, CONDITIONS, type Product, type ProductCardDTO } from "@/lib/types";
import styles from "./ProductQuickView.module.css";

type Props = {
  product: ProductCardDTO | null;
  onClose: () => void;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Loads the full product for the card that was clicked, then renders the panel. */
export function ProductQuickView({ product, onClose }: Props) {
  const [full, setFull] = useState<Product | null>(null);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    if (!product) return;
    let live = true;
    api<Product>(`/products/${product.slug}`)
      .then((data) => live && setFull(data))
      .catch(() => live && setFailed(product.slug));
    return () => {
      live = false;
    };
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;
  const ready = full?.slug === product.slug ? full : null;

  return createPortal(
    <div className={styles.overlay} role="presentation">
      <button type="button" className={styles.backdrop} aria-label="Close quick view" onClick={onClose} />
      {ready ? (
        <QuickViewPanel key={ready.id} product={ready} card={product} onClose={onClose} />
      ) : (
        <div className={styles.modal} role="dialog" aria-modal="true" aria-label="Loading product">
          <p style={{ padding: 48 }}>
            {failed === product.slug ? "Couldn't load this product. Please try again." : "Loading…"}
          </p>
        </div>
      )}
    </div>,
    document.body,
  );
}

function QuickViewPanel({ product, card, onClose }: { product: Product; card: ProductCardDTO; onClose: () => void }) {
  const titleId = useId();
  const [activeImage, setActiveImage] = useState(0);
  const p = usePurchase(product, card);
  const gallery = product.images;
  const discount = percentOff(p.variant.price, p.variant.compareAtPrice);
  const category = CATEGORIES.find((c) => c.slug === product.category)?.name ?? product.category;

  return (
    <div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
        <X size={18} />
      </button>

      <div className={styles.gallery}>
        <div className={styles.mainImage}>
          <div className={styles.imageStage}>
            {gallery.length ? (
              <Image
                src={gallery[activeImage] ?? gallery[0]}
                alt={product.name}
                fill
                sizes="(max-width: 900px) 90vw, 420px"
                priority
              />
            ) : (
              <div className={styles.noPhoto}>
                <Camera size={30} aria-hidden />
                <b>Photos coming soon</b>
              </div>
            )}
          </div>
          {p.color && <span className={styles.colorChip}>{p.color}</span>}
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
                  <Star key={i} size={18} fill={i < Math.round(product.rating) ? "#EBC80C" : "none"} color="#EBC80C" />
                ))}
              </div>
              <span className={styles.ratingLabel}>{product.rating.toFixed(1)} Star Rating</span>
              <span className={styles.ratingCount}>({product.reviewCount.toLocaleString("en-GH")} reviews)</span>
            </div>
          )}
          <h2 className={styles.title} id={titleId}>
            {product.name}
          </h2>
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
            <p>
              <span>Category:</span> <strong>{category}</strong>
            </p>
          </div>
        </div>

        <div className={styles.prices}>
          <span className={styles.price}>{formatPrice(p.variant.price)}</span>
          {p.variant.compareAtPrice && <span className={styles.priceOld}>{formatPrice(p.variant.compareAtPrice)}</span>}
          {discount !== undefined && <span className={styles.offBadge}>{discount}% OFF</span>}
        </div>

        <div className={styles.divider} />

        <div className={styles.options}>
          <div className={styles.optionRow}>
            {product.colors.length > 0 && (
              <label className={styles.option}>
                <span className={styles.optionLabel}>Colour</span>
                <select className={styles.select} value={p.color} onChange={(e) => p.setColor(e.target.value)}>
                  {product.colors.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            )}
            <label className={styles.option}>
              <span className={styles.optionLabel}>Option</span>
              <select className={styles.select} value={p.variant.id} onChange={(e) => p.selectVariant(e.target.value)}>
                {product.variants.map((v) => (
                  <option key={v.id} value={v.id} disabled={v.stock === 0}>
                    {v.label} — {formatPrice(v.price)}
                    {v.stock === 0 ? " (sold out)" : ""}
                  </option>
                ))}
              </select>
            </label>
          </div>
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
            <Link href={`/product/${product.slug}`} onClick={onClose}>
              Full details →
            </Link>
          </div>
        </div>

        <div className={styles.safeCheckout}>
          <span>{product.warrantyMonths ? `${product.warrantyMonths}-month warranty · ` : ""}Secure checkout</span>
          <div className={styles.payMarks} aria-hidden>
            {["MTN MoMo", "Telecel Cash", "Visa", "Mastercard"].map((name) => (
              <span key={name} className={styles.payMark}>
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
