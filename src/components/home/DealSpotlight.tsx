"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useProductActions } from "@/features/product-actions";
import { formatGHS, percentOff } from "@/lib/money";
import type { HomePageData } from "@/server/services/merchandising";
import styles from "./Home.module.css";
import { useCarousel } from "./useCarousel";

type Deal = HomePageData["dealsOfTheDay"][number];

/** "Deal of the Day" slider between Trending and Best Deals. Each deal picks its own look
    (merchandising.ts SPOTLIGHT.dealsOfTheDay): "split", "bigprice" or "lineup". */
export function DealSpotlight({ deals }: { deals: Deal[] }) {
  const count = deals.length;
  const { active, go, rootProps } = useCarousel(count, 7000);
  if (!count) return null;

  return (
    <section
      className={styles.sec}
      aria-label="Deal of the Day"
      aria-roledescription="carousel"
    >
      <div {...rootProps} className={styles.dealTrack}>
        {deals.map((d, i) => (
          <article
            key={d.product.id}
            className={
              d.look === "bigprice"
                ? `${styles.spot} ${styles.bp}`
                : styles.spot
            }
            data-active={i === active || undefined}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}: ${d.product.title}`}
            aria-hidden={i !== active}
            inert={i !== active}
          >
            {d.look === "bigprice" ? (
              <BigPriceSlide deal={d} />
            ) : (
              <SplitSlide deal={d} />
            )}
          </article>
        ))}
      </div>
      {count > 1 && (
        <div className={styles.dealNav}>
          <button
            type="button"
            onClick={() => go(active - 1)}
            aria-label="Previous deal"
          >
            <ChevronLeft size={20} aria-hidden />
          </button>
          <div
            className={styles.dealDots}
            role="group"
            aria-label="Choose a deal"
          >
            {deals.map((d, i) => (
              <button
                key={d.product.id}
                type="button"
                onClick={() => go(i)}
                aria-current={i === active}
                aria-label={`Show deal ${i + 1}: ${d.product.title}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(active + 1)}
            aria-label="Next deal"
          >
            <ChevronRight size={20} aria-hidden />
          </button>
        </div>
      )}
    </section>
  );
}

function Ctas({ deal }: { deal: Deal }) {
  const actions = useProductActions(deal.product);
  return (
    <div className={styles.ctas}>
      <Link href={`/product/${deal.product.slug}`} className={styles.btn}>
        Buy Now <ArrowRight size={18} aria-hidden />
      </Link>
      <button
        type="button"
        className={`${styles.btn} ${styles.btnLine}`}
        onClick={() => actions.addToCart()}
      >
        <ShoppingBag size={18} aria-hidden /> Add to bag
      </button>
    </div>
  );
}

function Flags() {
  return (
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
  );
}

/** Big "40% OFF" mark on the blue. The number is the product's live discount (sale price vs
    regular price), so it follows whatever price is set for the product. */
function OffMark({ off }: { off: number }) {
  const digits = String(off);
  return (
    <span className={styles.offMark} role="img" aria-label={`${off}% off`}>
      {digits.slice(0, -1)}
      <span className={styles.offLast}>
        <span>{digits.slice(-1)}</span>
        <sup>%</sup>
        <small>OFF</small>
      </span>
    </span>
  );
}

/** Drops a photo by its empty space underneath so the product stands on the card's edge. */
const foot = (share: number) => ({ "--foot": `${(share * 100).toFixed(1)}%` }) as React.CSSProperties;

/** Products grouped as in design 05 (or one group photo), optionally with the % off sticker. */
function Art({ deal, sticker = true }: { deal: Deal; sticker?: boolean }) {
  const { product, extras, photo } = deal;
  const off = percentOff(product.price, product.originalPrice);
  if (photo) {
    return (
      <div className={styles.spotArt} data-look="lineup">
        <Image src={photo} alt={product.title} width={760} height={320} sizes="(max-width: 900px) 92vw, 640px" className={styles.spotLineup} />
        {sticker && off ? <OffMark off={off} /> : null}
      </div>
    );
  }
  return (
    <div className={styles.spotArt} data-look={sticker ? "split" : undefined}>
      <div className={styles.spotStage}>
        {extras[0] && (
          <Image
            src={extras[0].src}
            alt=""
            width={420}
            height={420}
            className={styles.spotH}
            style={foot(extras[0].foot)}
          />
        )}
        <Image
          src={product.image}
          alt={product.title}
          width={480}
          height={480}
          className={styles.spotP}
          style={foot(deal.productFoot)}
        />
        {extras[1] && (
          <Image
            src={extras[1].src}
            alt=""
            width={300}
            height={300}
            className={styles.spotE}
            style={foot(extras[1].foot)}
          />
        )}
      </div>
      {sticker && off ? <OffMark off={off} /> : null}
    </div>
  );
}

/** Light split: copy on the left, products grouped on the blue slash (design 01 + 05). */
function SplitSlide({ deal }: { deal: Deal }) {
  const { product, summary } = deal;
  const saving = product.originalPrice
    ? product.originalPrice - product.price
    : 0;
  return (
    <>
      <div className={styles.spotCopy}>
        <span className={styles.kick}>
          <Clock size={16} aria-hidden /> Deal of the Day
        </span>
        <h2>
          {product.title}
          {saving > 0 && <span>Save {formatGHS(saving)}</span>}
        </h2>
        {summary && <p>{summary}</p>}
        <div className={styles.spotPrice}>
          <b>{formatGHS(product.price)}</b>
          {product.originalPrice && <s>{formatGHS(product.originalPrice)}</s>}
        </div>
        <Ctas deal={deal} />
        <Flags />
      </div>
      <Art deal={deal} />
    </>
  );
}

/** Huge price on the left, products grouped on the right (design 05 "Big Price, Phone Right"). */
function BigPriceSlide({ deal }: { deal: Deal }) {
  const { product } = deal;
  const saving = product.originalPrice
    ? product.originalPrice - product.price
    : 0;
  return (
    <>
      <div className={styles.spotCopy}>
        <span className={styles.kick}>
          <Clock size={16} aria-hidden /> Deal of the Day
        </span>
        <p className={styles.bpEnds}>
          <Countdown /> <span>left today</span>
        </p>
        <p className={styles.bpHuge}>{formatGHS(product.price)}</p>
        {product.originalPrice && (
          <p className={styles.bpWas}>
            Was <s>{formatGHS(product.originalPrice)}</s> · you save{" "}
            <b>{formatGHS(saving)}</b>
          </p>
        )}
        <h2 className={styles.bpName}>{product.title}</h2>
        <Ctas deal={deal} />
        <Flags />
      </div>
      <Art deal={deal} sticker={false} />
    </>
  );
}

/** Time left until midnight in Ghana (GMT all year), when the day's deals change. */
function Countdown() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() + 1,
      );
      setLeft(Math.max(0, Math.floor((end - now.getTime()) / 1000)));
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  const pad = (n: number) =>
    left === null ? "--" : String(n).padStart(2, "0");
  const s = left ?? 0;
  return (
    <span className={styles.clock} role="timer" aria-label="Time left today">
      <b>{pad(Math.floor(s / 3600))}</b>
      <i>:</i>
      <b>{pad(Math.floor((s % 3600) / 60))}</b>
      <i>:</i>
      <b>{pad(s % 60)}</b>
    </span>
  );
}
