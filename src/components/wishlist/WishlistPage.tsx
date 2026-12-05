"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Home, ShoppingCart, X } from "lucide-react";
import { useHydrated } from "@/features/hydration";
import { useProductActions } from "@/features/product-actions";
import { useWishlist } from "@/features/wishlist/store";
import { formatGHS as formatPrice } from "@/lib/money";
import type { ProductCardDTO } from "@/lib/types";
import styles from "./WishlistPage.module.css";

export function WishlistPage() {
  const hydrated = useHydrated();
  const stored = useWishlist((st) => st.items);
  const items = hydrated ? stored : [];

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <div className={`container ${styles.breadcrumbInner}`}>
          <Link href="/" className={styles.crumb}>
            <Home size={18} />
            Home
          </Link>
          <ChevronRight size={12} />
          <span className={styles.crumbActive}>Wishlist</span>
        </div>
      </nav>

      <div className={`container ${styles.content}`}>
        <div className={styles.card}>
          <div className={styles.heading}>
            <h1>Wishlist</h1>
          </div>

          <div className={styles.tableHead} aria-hidden={items.length === 0}>
            <span className={styles.colProducts}>Products</span>
            <span className={styles.colPrice}>Price</span>
            <span className={styles.colStock}>Stock Status</span>
            <span className={styles.colActions}>Actions</span>
          </div>

          {items.length === 0 ? (
            <div className={styles.empty}>
              <p>Your wishlist is empty.</p>
              <Link href="/shop" className={styles.addBtn}>
                Browse products
                <ShoppingCart size={20} strokeWidth={2} aria-hidden />
              </Link>
            </div>
          ) : (
            <ul className={styles.list}>
              {items.map((item) => (
                <WishlistRow key={item.id} item={item} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function WishlistRow({ item }: { item: ProductCardDTO }) {
  const actions = useProductActions(item);
  const remove = useWishlist((st) => st.remove);
  const href = `/product/${item.slug}`;

  return (
    <li className={styles.row}>
      <div className={styles.product}>
        <Link href={href} className={styles.thumb}>
          <Image src={item.image} alt="" width={72} height={72} className={styles.thumbImg} />
        </Link>
        <Link href={href} className={styles.title}>
          {item.title}
        </Link>
      </div>
      <div className={styles.price}>
        {item.originalPrice != null && <span className={styles.original}>{formatPrice(item.originalPrice)}</span>}
        <span className={styles.current}>{formatPrice(item.price)}</span>
      </div>
      <p className={item.inStock ? styles.inStock : styles.outOfStock}>{item.inStock ? "IN STOCK" : "OUT OF STOCK"}</p>
      <div className={styles.actions}>
        <button
          type="button"
          className={item.inStock ? styles.addBtn : styles.addBtnDisabled}
          disabled={!item.inStock}
          onClick={() => actions.addToCart()}
        >
          Add to cart
          <ShoppingCart size={20} strokeWidth={2} aria-hidden />
        </button>
        <button
          type="button"
          className={styles.remove}
          aria-label={`Remove ${item.title} from wishlist`}
          onClick={() => remove(item.id)}
        >
          <X size={16} strokeWidth={2.5} aria-hidden />
        </button>
      </div>
    </li>
  );
}
