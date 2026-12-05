"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, MapPin, ShoppingCart, Truck } from "lucide-react";
import { useProductActions } from "@/features/product-actions";
import { formatGHS, percentOff } from "@/lib/money";
import type { ProductCardDTO } from "@/lib/types";
import styles from "./Home.module.css";

type Props = { product: ProductCardDTO; summary: string; extras: { src: string; alt: string }[] };

/** "Deal of the Day" — design 02's hero, reused as a mid-page spotlight. */
export function DealSpotlight({ product, summary, extras }: Props) {
  const actions = useProductActions(product);
  const saving = product.originalPrice ? product.originalPrice - product.price : 0;
  const off = percentOff(product.price, product.originalPrice);
  const href = `/product/${product.slug}`;

  return (
    <section className={`${styles.sec} ${styles.spot}`} aria-labelledby="deal-of-the-day">
      <div className={styles.spotCopy}>
        <span className={styles.kick}>
          <Clock size={16} aria-hidden /> Deal of the Day
        </span>
        <h2 id="deal-of-the-day">
          {product.title}
          {saving > 0 && <span>Save {formatGHS(saving)}</span>}
        </h2>
        {summary && <p>{summary}</p>}
        <div className={styles.spotPrice}>
          <b>{formatGHS(product.price)}</b>
          {product.originalPrice && <s>{formatGHS(product.originalPrice)}</s>}
        </div>
        <div className={styles.ctas}>
          <Link href={href} className={styles.btn}>
            Buy Now <ArrowRight size={18} aria-hidden />
          </Link>
          <button type="button" className={`${styles.btn} ${styles.btnLine}`} onClick={() => actions.addToCart()}>
            <ShoppingCart size={18} aria-hidden /> Add to Cart
          </button>
        </div>
        <ul className={styles.flags}>
          <li>
            <MapPin size={16} aria-hidden /> UPSA, Accra
          </li>
          <li>
            <MapPin size={16} aria-hidden /> KNUST, Kumasi
          </li>
          <li>
            <Truck size={16} aria-hidden /> Delivery across Ghana
          </li>
        </ul>
      </div>
      <div className={styles.spotArt}>
        {extras[0] && <Image src={extras[0].src} alt="" width={420} height={420} className={styles.spotH} />}
        <Image src={product.image} alt={product.title} width={480} height={480} className={styles.spotP} />
        {extras[1] && <Image src={extras[1].src} alt="" width={300} height={300} className={styles.spotE} />}
        <span className={styles.sticker}>
          {off ? `${off}%` : "Hot"}
          <br />
          {off ? "off" : "deal"}
        </span>
      </div>
    </section>
  );
}
