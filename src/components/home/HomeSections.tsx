import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  Gift,
  RefreshCcw,
  ShieldCheck,
  Store,
  Truck,
  Zap,
} from "lucide-react";
import { NewsletterForm } from "@/components/layout/Newsletter";
import { ProductCard } from "@/components/product/ProductCard";
import { formatGHS } from "@/lib/money";
import { STORE } from "@/lib/store-info";
import type { ProductCardDTO } from "@/lib/types";
import type { HomePageData } from "@/server/services/merchandising";
import styles from "./Home.module.css";
import { RailNav } from "./RailNav";

type Img = { src: string; alt: string } | undefined;

function Head({
  title,
  href,
  link = "View All",
  extra,
  nav,
}: {
  title: string;
  href: string;
  link?: string;
  extra?: React.ReactNode;
  nav?: React.ReactNode;
}) {
  return (
    <div className={styles.head}>
      <h2>{title}</h2>
      {extra}
      <Link href={href}>
        {link} <ArrowRight size={16} aria-hidden />
      </Link>
      {nav}
    </div>
  );
}

/** Design 05 trust bar. */
export function TrustBar({ freeThreshold }: { freeThreshold: number }) {
  const items = [
    {
      Icon: Truck,
      title: "Delivery across Ghana",
      text: `Free in Accra over ${formatGHS(freeThreshold)}`,
    },
    {
      Icon: ShieldCheck,
      title: "Tested & warrantied",
      text: "New and UK used",
    },
    {
      Icon: RefreshCcw,
      title: "Swap & sell",
      text: "Instant trade-in estimate",
    },
    {
      Icon: Store,
      title: "Two branches",
      // One line per branch, in full: "Opposite Sel Filling Station, UPSA, Accra".
      text: STORE.branches.map(({ place, city }) => {
        const line = place.replace(/ \((.+)\)$/, ", $1");
        return line.includes(city) ? line : `${line}, ${city}`;
      }),
    },
  ];
  return (
    <section className={styles.strip} aria-label="Why shop with techassure">
      <ul className="container">
        {items.map(({ Icon, title, text }) => (
          <li key={title}>
            <Icon size={28} strokeWidth={1.5} aria-hidden />
            <p>
              <b>{title}</b>
              {(Array.isArray(text) ? text : [text]).map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Two rows of brand logos drifting in opposite directions. Display only: not links. */
/** Optical sizing: every logo covers about the same area (so a square mark isn't dwarfed by
    a long wordmark), within a height and width cap. Returns the desktop size in px. */
function logoSize(width = 2, height = 1) {
  const ratio = width / height;
  let h = Math.min(52, Math.sqrt(5800 / ratio));
  let w = h * ratio;
  if (w > 160) [w, h] = [160, 160 / ratio];
  return { w: Math.round(w), h: Math.round(h) };
}

export function BrandGrid({ brands }: { brands: HomePageData["brands"] }) {
  if (!brands.length) return null;
  // Each brand appears in one row only: first half on top, the rest below.
  const half = Math.ceil(brands.length / 2);
  const rows = [brands.slice(0, half), brands.slice(half)];
  return (
    <section className={styles.sec} aria-label="Brands we sell">
      <div className={styles.brands}>
        {rows.map((row, r) => (
          <div
            key={r}
            className={styles.brandRow}
            data-dir={r ? "left" : "right"}
          >
            {/* The list is drawn twice so the loop has no gap; the copy is hidden from screen readers. */}
            {[0, 1].map((copy) => (
              <ul
                key={copy}
                className={styles.brandTrack}
                aria-hidden={copy === 1 ? true : undefined}
              >
                {row.map((b) => {
                  const { w, h } = logoSize(b.width, b.height);
                  return (
                    <li key={b.id} className={styles.brand}>
                      <Image
                        src={b.src}
                        alt={copy === 0 ? b.name : ""}
                        width={w}
                        height={h}
                        style={{ "--w": w, "--h": h } as React.CSSProperties}
                      />
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

/** A titled row of design 05 product tiles: a grid, or with `rail` a swipe rail with arrows. */
export function ProductRow({
  title,
  href,
  items,
  extra,
  rail,
}: {
  title: string;
  href: string;
  items: ProductCardDTO[];
  extra?: React.ReactNode;
  rail?: boolean;
}) {
  if (!items.length) return null;
  const railId = `rail-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section className={styles.sec}>
      <Head
        title={title}
        href={href}
        extra={extra}
        nav={rail && <RailNav target={railId} label={title} />}
      />
      <div
        id={rail ? railId : undefined}
        className={rail ? styles.rail : styles.grid}
      >
        {items.map((p) => (
          <ProductCard key={p.id} product={p} variant="tile" />
        ))}
      </div>
    </section>
  );
}

/** Design 03 Flash Offers + New Arrivals banners. */
export function OfferBanners({
  flash,
  newArrival,
}: {
  flash: Img;
  newArrival: Img;
}) {
  return (
    <section className={`${styles.sec} ${styles.banners}`}>
      <div className={styles.flash}>
        <h2>
          <Zap size={30} aria-hidden /> Flash offers
        </h2>
        <p>Top tech, lower prices. Real price drops on tested devices.</p>
        <Link href="/shop?deals=1" className={styles.pill}>
          Shop Now <ArrowRight size={16} aria-hidden />
        </Link>
        {flash && <Image src={flash.src} alt="" width={360} height={360} />}
      </div>
      <div className={styles.newArr}>
        <h2>New Arrivals</h2>
        <p>iPhone 18 Pro Max is here, from 256GB.</p>
        <Link
          href="/shop?sort=newest"
          className={`${styles.pill} ${styles.pillDark}`}
        >
          Explore Now <ArrowRight size={16} aria-hidden />
        </Link>
        <span className={styles.tag}>NEW</span>
        {newArrival && (
          <Image src={newArrival.src} alt="" width={360} height={360} />
        )}
      </div>
    </section>
  );
}

/** Design 02 "Ideas for Your Next Upgrade" tiles. */
export function UpgradeIdeas({ ideas }: { ideas: HomePageData["ideas"] }) {
  return (
    <section className={styles.sec}>
      <Head
        title="Ideas for Your Next Upgrade"
        href="/shop"
        link="See more ideas"
      />
      <div className={styles.ideas}>
        {ideas.map((idea) => (
          <Link key={idea.title} href={idea.href} className={styles.idea}>
            <span className={styles.ideaArt}>
              {idea.images.map((img) => (
                <Image
                  key={img.src}
                  src={img.src}
                  alt=""
                  width={240}
                  height={240}
                />
              ))}
            </span>
            <span className={styles.ideaTxt}>
              <b>{idea.title}</b>
              <small>
                {idea.count} product{idea.count === 1 ? "" : "s"}
              </small>
            </span>
            <i>
              <ChevronRight size={16} strokeWidth={2.4} aria-hidden />
            </i>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Design 01 "Swap & save" banner. The amount is the /swap estimator's figure. */
export function SwapPromo({ swap }: { swap: HomePageData["swap"] }) {
  if (!swap.upTo) return null;
  return (
    <section className={`${styles.sec} ${styles.promo}`}>
      <div className={styles.promoCopy}>
        <small>Swap &amp; save</small>
        <h2>Up to {formatGHS(swap.upTo)} off</h2>
        <p>when you trade in your {swap.model} towards a new phone</p>
        <Link href="/swap" className={`${styles.btn} ${styles.btnWhite}`}>
          Get my swap value <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
      <div className={styles.fan} aria-hidden>
        {swap.fan.map((img, i) => (
          <Image
            key={img.src + i}
            src={img.src}
            alt=""
            width={260}
            height={260}
          />
        ))}
      </div>
      <p className={styles.script} aria-hidden>
        Better
        <br />
        Faster
        <br />
        Smarter
      </p>
    </section>
  );
}

/** Design 02 Exclusive Deals + newsletter pair. */
export function DealsAndNewsletter() {
  return (
    <section className={`${styles.sec} ${styles.pair}`}>
      <div className={styles.exclusive}>
        <span className={styles.gift}>
          <Gift size={40} strokeWidth={1.6} aria-hidden />
        </span>
        <div>
          <h2>Exclusive Deals for You!</h2>
          <p>
            Weekly drops on tested phones, posted first on{" "}
            {STORE.instagramHandle}.
          </p>
          <Link href="/shop?deals=1">
            Shop Deals <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </div>
      <div className={styles.news}>
        <h2>Get the Latest Tech &amp; Deals</h2>
        <p>New stock and swap prices in your inbox. No spam.</p>
        <NewsletterForm
          className={styles.newsForm}
          placeholder="Enter your email"
          statusClassName={styles.newsStatus}
        />
      </div>
    </section>
  );
}
