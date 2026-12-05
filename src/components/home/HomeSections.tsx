import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  MessageCircle,
  RefreshCcw,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";
import { NewsletterForm } from "@/components/layout/Newsletter";
import { ProductCard } from "@/components/product/ProductCard";
import { InstagramIcon } from "@/components/icons/SocialIcons";
import { formatGHS, percentOff } from "@/lib/money";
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

type Banners = HomePageData["banners"];

/** Flash offers mark: a filled amber lightning bolt with a lit edge, like a sale sticker. */
function FlashBolt() {
  return (
    <svg
      className={styles.offerMark}
      width="20"
      height="26"
      viewBox="0 0 20 26"
      aria-hidden
    >
      <defs>
        <linearGradient id="flash-bolt" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#ffe37a" />
          <stop offset="0.55" stopColor="#ffb020" />
          <stop offset="1" stopColor="#f07800" />
        </linearGradient>
      </defs>
      <path
        d="M12.6 0.8 1.6 14.6h7.1l-2.3 10.6 11.9-15.1h-7.3l1.6-9.3z"
        fill="url(#flash-bolt)"
        stroke="#b85600"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path d="M11.4 3.6 4.3 12.9h2.4z" fill="#fff6cf" opacity="0.8" />
    </svg>
  );
}

/** New arrival mark: a shop swing tag with a punched hole, a string and "NEW" on it. */
function NewTag() {
  return (
    <svg
      className={styles.offerMark}
      width="46"
      height="22"
      viewBox="0 0 46 22"
      aria-hidden
    >
      <defs>
        <linearGradient id="new-tag" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a9be0" />
          <stop offset="1" stopColor="#0b6aa6" />
        </linearGradient>
      </defs>
      <path
        d="M12.6 11C9 9 6 4 1 1.5"
        fill="none"
        stroke="#8a94a6"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M6 11 12.5 3.2C13 2.6 13.6 2.3 14.4 2.3H43a2 2 0 0 1 2 2v13.4a2 2 0 0 1-2 2H14.4c-.8 0-1.4-.3-1.9-.9z"
        fill="url(#new-tag)"
        stroke="#0a5a8e"
        strokeWidth="0.8"
      />
      <circle
        cx="12.6"
        cy="11"
        r="1.7"
        fill="#ffffff"
        stroke="#0a5a8e"
        strokeWidth="0.6"
      />
      <text
        x="30"
        y="14.6"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="800"
        fill="#ffffff"
        letterSpacing="0.4"
      >
        NEW
      </text>
    </svg>
  );
}

/** A product standing on the card's floor, with a soft mirror image under it. `fit` says where
    the product sits in its photo, so its base meets the floor line and every product shows at
    the same height however much empty space its photo has. */
function FloorShot({
  image,
  fit,
}: {
  image: { src: string };
  fit: { foot: number; fill: number };
}) {
  const style = {
    "--foot": `${(fit.foot * 100).toFixed(1)}%`,
    "--fill": fit.fill.toFixed(3),
  } as React.CSSProperties;
  return (
    <span className={styles.room} style={style} aria-hidden>
      <Image
        src={image.src}
        alt=""
        width={420}
        height={420}
        className={styles.roomP}
      />
      <Image
        src={image.src}
        alt=""
        width={420}
        height={420}
        className={styles.roomR}
      />
    </span>
  );
}

/** Design 02 "Floor & Reflection": Flash offers + New Arrivals banners. */
export function OfferBanners({ flash, newArrival }: Banners) {
  return (
    <section className={`${styles.sec} ${styles.banners}`}>
      {flash && (
        <div className={styles.flash}>
          <div className={styles.offerCopy}>
            <span className={styles.offerKick}>
              <FlashBolt /> Flash offers
            </span>
            <h2>
              {flash.upTo > 0
                ? `Up to ${flash.upTo}% off`
                : "Top tech, lower prices"}
            </h2>
            <p>Real price drops on tested devices, today only.</p>
            <Link
              href="/shop?deals=1"
              className={`${styles.btn} ${styles.btnLight}`}
            >
              Shop flash offers <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <FloorShot image={flash.image} fit={flash.fit} />
        </div>
      )}
      {newArrival && (
        <div className={styles.newArr}>
          <div className={styles.offerCopy}>
            <span className={styles.offerKick}>
              <NewTag /> New arrival
            </span>
            <h2>{newArrival.title}</h2>
            <p>From {formatGHS(newArrival.from)}, 256GB.</p>
            <Link
              href="/shop?sort=newest"
              className={`${styles.btn} ${styles.btnInk}`}
            >
              Explore new arrivals <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <FloorShot image={newArrival.image} fit={newArrival.fit} />
        </div>
      )}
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
                  width={360}
                  height={360}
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

/** Design 05 "One sign-up band": the newsletter as one wide band, with the three biggest
    live price drops underneath so the promise of deals is backed by real ones. */
export function DealsAndNewsletter({ deals }: { deals: ProductCardDTO[] }) {
  return (
    <section className={styles.sec}>
      <div className={styles.signup}>
        <div>
          <p className={styles.signupKick}>Exclusive deals for you</p>
          <h2>Hear about price drops first</h2>
          <p>New stock, swap prices and member-only deals. No spam.</p>
        </div>
        <div>
          <NewsletterForm
            className={styles.newsForm}
            buttonLabel="Sign up"
            placeholder="Enter your email"
            statusClassName={styles.newsStatus}
          />
          <p className={styles.follow}>
            Or follow us:
            <a href={STORE.socials.instagram} target="_blank" rel="noopener noreferrer">
              <InstagramIcon size={15} /> {STORE.instagramHandle}
            </a>
            <a href={STORE.whatsapp} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={15} aria-hidden /> WhatsApp
            </a>
          </p>
        </div>
      </div>
      {deals.length > 0 && (
        <div className={styles.dealStrip}>
          {deals.map((p) => (
            <Link key={p.id} href={`/product/${p.slug}`} className={styles.dealChip}>
              <Image src={p.image} alt="" width={54} height={54} />
              <span>
                <b>{p.title}</b>
                <small>
                  {p.originalPrice && <s>{formatGHS(p.originalPrice)}</s>} {formatGHS(p.price)}
                </small>
              </span>
              {percentOff(p.price, p.originalPrice) && (
                <em>-{percentOff(p.price, p.originalPrice)}%</em>
              )}
            </Link>
          ))}
          <Link href="/shop?deals=1" className={styles.allDeals}>
            All deals <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      )}
    </section>
  );
}
