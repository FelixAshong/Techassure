import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight, Gift, RefreshCcw, ShieldCheck, Store, Truck, Zap } from "lucide-react";
import { NewsletterForm } from "@/components/layout/Newsletter";
import { ProductCard } from "@/components/product/ProductCard";
import { formatGHS } from "@/lib/money";
import { STORE } from "@/lib/store-info";
import type { ProductCardDTO } from "@/lib/types";
import type { HomePageData, HomeTile } from "@/server/services/merchandising";
import styles from "./Home.module.css";

type Img = { src: string; alt: string } | undefined;

function Head({ title, href, link = "View All", extra }: { title: string; href: string; link?: string; extra?: React.ReactNode }) {
  return (
    <div className={styles.head}>
      <h2>{title}</h2>
      {extra}
      <Link href={href}>
        {link} <ArrowRight size={16} aria-hidden />
      </Link>
    </div>
  );
}

/** Design 05 trust bar. */
export function TrustBar({ freeThreshold }: { freeThreshold: number }) {
  const items = [
    { Icon: Truck, title: "Delivery across Ghana", text: `Free in Accra over ${formatGHS(freeThreshold)}` },
    { Icon: ShieldCheck, title: "Tested & warrantied", text: "New and UK used" },
    { Icon: RefreshCcw, title: "Swap & sell", text: "Instant trade-in estimate" },
    { Icon: Store, title: "Two branches", text: "UPSA · KNUST" },
  ];
  return (
    <section className={styles.strip} aria-label="Why shop with techassure">
      <ul className="container">
        {items.map(({ Icon, title, text }) => (
          <li key={title}>
            <Icon size={28} strokeWidth={1.5} aria-hidden />
            <p>
              <b>{title}</b>
              <span>{text}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Design 02 category cards. */
export function CategoryCards({ items }: { items: HomeTile[] }) {
  if (!items.length) return null;
  return (
    <nav className={styles.cats} aria-label="Shop by category">
      {items.map((c) => (
        <Link key={c.title} href={c.href} className={styles.cat}>
          <Image src={c.image} alt="" width={124} height={124} />
          <span>
            <b>{c.title}</b>
            <small>{c.text}</small>
          </span>
          <i>
            <ChevronRight size={16} strokeWidth={2.4} aria-hidden />
          </i>
        </Link>
      ))}
    </nav>
  );
}

export function BrandGrid({ brands }: { brands: HomePageData["brands"] }) {
  return (
    <section className={styles.sec}>
      <Head title="Shop by Brand" href="/shop" />
      <div className={styles.brands}>
        {brands.map((b) => (
          <Link key={b.id} href={b.href} className={styles.brand} aria-label={b.name}>
            <Image src={b.src} alt={b.name} width={140} height={48} />
          </Link>
        ))}
      </div>
    </section>
  );
}

/** A titled row of design 05 product tiles. */
export function ProductRow({ title, href, items, extra }: { title: string; href: string; items: ProductCardDTO[]; extra?: React.ReactNode }) {
  if (!items.length) return null;
  return (
    <section className={styles.sec}>
      <Head title={title} href={href} extra={extra} />
      <div className={styles.grid}>
        {items.map((p) => (
          <ProductCard key={p.id} product={p} variant="tile" />
        ))}
      </div>
    </section>
  );
}

/** Design 03 Flash Offers + New Arrivals banners. */
export function OfferBanners({ flash, newArrival }: { flash: Img; newArrival: Img }) {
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
        <p>Be the first to get the iPhone 17 family.</p>
        <Link href="/shop?sort=newest" className={`${styles.pill} ${styles.pillDark}`}>
          Explore Now <ArrowRight size={16} aria-hidden />
        </Link>
        <span className={styles.tag}>NEW</span>
        {newArrival && <Image src={newArrival.src} alt="" width={360} height={360} />}
      </div>
    </section>
  );
}

/** Design 02 "Ideas for Your Next Upgrade" tiles. */
export function UpgradeIdeas({ ideas }: { ideas: HomePageData["ideas"] }) {
  return (
    <section className={styles.sec}>
      <Head title="Ideas for Your Next Upgrade" href="/shop" link="See more ideas" />
      <div className={styles.ideas}>
        {ideas.map((idea) => (
          <Link key={idea.title} href={idea.href} className={styles.idea}>
            <span className={styles.ideaArt}>
              {idea.images.map((img) => (
                <Image key={img.src} src={img.src} alt="" width={240} height={240} />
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

/**
 * Swap & Sell and UK used cards. The swap card's text comes from
 * Admin → Settings → Home promo card, so staff can change it.
 */
export function OfferCards({ offers }: { offers: HomePageData["offers"] }) {
  const swap = offers.swap;
  return (
    <section className={`${styles.sec} ${styles.offers}`}>
      {swap && (
        <Link href={swap.href} className={`${styles.offer} ${styles.offerA}`}>
          <span>
            <small>
              {swap.title} {swap.highlight}
            </small>
            <b>{swap.text}</b>
            <em>
              {swap.ctaLabel} <ArrowRight size={14} aria-hidden />
            </em>
          </span>
          {offers.swapImage && <Image src={offers.swapImage.src} alt="" width={260} height={260} />}
        </Link>
      )}
      {offers.ukUsedFrom && (
        <Link href="/shop?condition=uk-used" className={`${styles.offer} ${styles.offerB}`}>
          <span>
            <small>Tested UK used</small>
            <b>iPhones from {formatGHS(offers.ukUsedFrom)}</b>
            <em>
              Shop UK used <ArrowRight size={14} aria-hidden />
            </em>
          </span>
          {offers.ukUsedImage && <Image src={offers.ukUsedImage.src} alt="" width={260} height={260} />}
        </Link>
      )}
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
          <Image key={img.src + i} src={img.src} alt="" width={260} height={260} />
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
          <p>Weekly drops on tested phones, posted first on {STORE.instagramHandle}.</p>
          <Link href="/shop?deals=1">
            Shop Deals <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </div>
      <div className={styles.news}>
        <h2>Get the Latest Tech &amp; Deals</h2>
        <p>New stock and swap prices in your inbox. No spam.</p>
        <NewsletterForm className={styles.newsForm} placeholder="Enter your email" statusClassName={styles.newsStatus} />
      </div>
    </section>
  );
}
