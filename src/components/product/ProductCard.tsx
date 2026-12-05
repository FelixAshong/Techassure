"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye, GitCompareArrows, Heart, ShieldCheck, ShoppingBag, Star } from "lucide-react";
import { useProductActions } from "@/features/product-actions";
import { formatGHS as formatPrice, percentOff } from "@/lib/money";
import { CONDITIONS, type ProductCardDTO } from "@/lib/types";
import { useQuickView } from "./QuickViewProvider";
import styles from "./ProductCard.module.css";

type Props = {
  product: ProductCardDTO;
  /** `tile` is the home page card: soft square photo, condition, name, price and a round add button. */
  variant?: "grid" | "featured" | "compact" | "tile";
};

function Stars({ rating, reviews, size = 14 }: { rating: number; reviews?: number; size?: number }) {
  return (
    <div className={styles.rating} aria-label={`Rated ${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={size}
          fill={i < Math.round(rating) ? "#EBC80C" : "none"}
          color="#EBC80C"
          aria-hidden
        />
      ))}
      {typeof reviews === "number" && <span>({reviews.toLocaleString("en-GH")})</span>}
    </div>
  );
}

/** Phones, laptops and iPads are priced by storage and colour, so their cards name the option
    the shown price is for; shoppers change it on the product page. */
const PRICED_BY_OPTION = new Set<ProductCardDTO["category"]>(["phones", "laptops", "tablets"]);

function priceSpec(p: ProductCardDTO): string | undefined {
  if (!PRICED_BY_OPTION.has(p.category)) return undefined;
  // core counts ("15-core CPU, 16-core GPU") make the line too long for a card; the product page has them
  const option = p.defaultVariantLabel
    .split(" · ")
    .filter((part) => !/-core/i.test(part))
    .join(" · ");
  return [option, p.defaultColor].filter(Boolean).join(" · ") || undefined;
}

export function ProductCard({ product, variant = "grid" }: Props) {
  const { openQuickView } = useQuickView();
  const actions = useProductActions(product);
  const href = `/product/${product.slug}`;
  const spec = priceSpec(product);

  const badgeClass =
    product.badge === "hot"
      ? "badge-hot"
      : product.badge === "soldout"
        ? "badge-soldout"
        : product.badge === "best"
          ? "badge-best"
          : "badge-sale";

  if (variant === "featured") {
    return (
      <article className={`${styles.card} ${styles.featured}`}>
        <Link href={href} className={styles.imageWrap}>
          <Image src={product.image} alt="" fill sizes="328px" />
          {(product.badge || product.badgeLabel) && (
            <div className={styles.badges}>
              {product.badgeLabel && (
                <span className={`badge ${badgeClass}`}>{product.badgeLabel}</span>
              )}
              {product.badge === "sale" && (
                <span className="badge badge-hot">HOT</span>
              )}
            </div>
          )}
        </Link>
        <div className={styles.body}>
          {product.rating && (
            <Stars rating={product.rating} reviews={product.reviews} size={18} />
          )}
          <h3>
            <Link href={href}>{product.title}</Link>
          </h3>
          <div className={styles.prices}>
            {product.originalPrice && (
              <span className="price-old">{formatPrice(product.originalPrice)}</span>
            )}
            <span className={`price ${styles.priceLg}`}>{formatPrice(product.price)}</span>
          </div>
          {product.description && <p className={styles.desc}>{product.description}</p>}
        </div>
        <div className={styles.actions}>
          <button
            type="button"
            className="btn btn-soft"
            aria-label={actions.inWishlist ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={actions.inWishlist}
            onClick={actions.toggleWishlist}
          >
            <Heart size={22} fill={actions.inWishlist ? "currentColor" : "none"} />
          </button>
          <button
            type="button"
            className={`btn btn-primary ${styles.add}`}
            onClick={() => actions.addToCart()}
            disabled={!product.inStock}
          >
            <ShoppingBag size={18} /> {product.inStock ? "Add to bag" : "Sold out"}
          </button>
          <button
            type="button"
            className="btn btn-soft"
            aria-label="Quick view"
            onClick={() => openQuickView(product)}
          >
            <Eye size={22} />
          </button>
        </div>
      </article>
    );
  }

  if (variant === "tile") {
    const off = percentOff(product.price, product.originalPrice);
    // Flyer card (design 07): a mini techassure price flyer.
    const tag = off ? "Mega sales" : product.condition === "new" ? "New" : CONDITIONS[product.condition];
    return (
      <article className={styles.tile}>
        <span className={styles.tileTag} data-deal={off ? "" : undefined}>
          {tag}
        </span>
        <button
          type="button"
          className={styles.tileFav}
          aria-label={actions.inWishlist ? `Remove ${product.title} from wishlist` : `Save ${product.title}`}
          aria-pressed={actions.inWishlist}
          onClick={actions.toggleWishlist}
        >
          <Heart size={16} fill={actions.inWishlist ? "currentColor" : "none"} />
        </button>
        <Link href={href} className={styles.tileImg} aria-label={product.title}>
          <Image src={product.image} alt="" fill sizes="(max-width: 640px) 60vw, 260px" />
          {product.warrantyMonths === 12 ? (
            <Image src="/images/badges/warranty-1-year.png" alt="1 year warranty" width={480} height={300} className={styles.tileWarrantyBadge} />
          ) : product.warrantyMonths ? (
            <span className={styles.tileWarranty}>
              <ShieldCheck size={12} aria-hidden />
              {product.warrantyMonths % 12 === 0 ? `${product.warrantyMonths / 12} yr` : `${product.warrantyMonths} mo`} warranty
            </span>
          ) : null}
        </Link>
        <h3 className={styles.tileName}>
          <Link href={href}>{product.title}</Link>
        </h3>
        <p className={styles.tilePrice}>
          {spec && <small className={styles.spec}>{spec}</small>}
          {product.originalPrice ? <s>{formatPrice(product.originalPrice)}</s> : !spec && <small>From</small>}
          <b>{formatPrice(product.price)}</b>
        </p>
        <button type="button" className={styles.tileAdd} onClick={() => actions.addToCart()} disabled={!product.inStock}>
          <ShoppingBag size={16} aria-hidden /> {product.inStock ? "Add to bag" : "Sold out"}
        </button>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className={`${styles.card} ${styles.compact}`}>
        <Link href={href} className={styles.compactImage}>
          <Image src={product.image} alt="" width={80} height={80} />
        </Link>
        <div>
          <h3>
            <Link href={href}>{product.title}</Link>
          </h3>
          <div className={styles.prices}>
            {product.originalPrice && (
              <span className="price-old">{formatPrice(product.originalPrice)}</span>
            )}
            <span className="price">{formatPrice(product.price)}</span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={`${styles.card} ${styles.grid}`}>
      <div className={styles.imageWrap}>
        <Link href={href} className={styles.imageLink} aria-label={product.title}>
          <Image src={product.image} alt="" fill sizes="248px" />
        </Link>
        {product.badgeLabel && (
          <span className={`badge ${badgeClass} ${styles.corner}`}>{product.badgeLabel}</span>
        )}
        <div className={styles.hoverActions}>
          <button
            type="button"
            aria-label={actions.inWishlist ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={actions.inWishlist}
            onClick={actions.toggleWishlist}
          >
            <Heart size={20} fill={actions.inWishlist ? "currentColor" : "none"} />
          </button>
          <button type="button" aria-label="Add to bag" onClick={() => actions.addToCart()} disabled={!product.inStock}>
            <ShoppingBag size={20} />
          </button>
          <button type="button" aria-label="Compare" aria-pressed={actions.inCompare} onClick={actions.toggleCompare}>
            <GitCompareArrows size={20} />
          </button>
          <button
            type="button"
            aria-label="Quick view"
            onClick={() => openQuickView(product)}
          >
            <Eye size={20} />
          </button>
        </div>
      </div>
      <div className={styles.body}>
        {product.rating ? (
          <Stars rating={product.rating} reviews={product.reviews} />
        ) : null}
        <p className={styles.condition}>
          {product.brand} · {CONDITIONS[product.condition]}
        </p>
        <h3>
          <Link href={href}>{product.title}</Link>
        </h3>
        {spec && <p className={styles.spec}>{spec}</p>}
        <div className={styles.prices}>
          {product.originalPrice && (
            <span className="price-old">{formatPrice(product.originalPrice)}</span>
          )}
          <span className="price">{formatPrice(product.price)}</span>
        </div>
      </div>
    </article>
  );
}
