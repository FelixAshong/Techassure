import Image from "next/image";
import Link from "next/link";
import { Heart, MapPin, Phone, Search, Truck, Zap } from "lucide-react";
import { formatGHS } from "@/lib/money";
import { STORE } from "@/lib/store-info";
import { navCategories } from "@/server/services/navigation";
import { getSettings } from "@/server/services/settings";
import { CartPopup } from "./CartPopup";
import { CategoryMegaMenu } from "./CategoryMegaMenu";
import { SignInPopup } from "./SignInPopup";
import styles from "./Header.module.css";

const NAV = [
  { label: "iPhone", href: "/shop?category=phones&brand=Apple" },
  { label: "Samsung", href: "/shop?category=phones&brand=Samsung" },
  { label: "Laptops", href: "/shop?category=laptops" },
  { label: "iPads", href: "/shop?category=tablets" },
  { label: "Audio", href: "/shop?category=audio" },
  { label: "Accessories", href: "/shop?category=accessories" },
  { label: "UK used", href: "/shop?condition=uk-used" },
  { label: "Swap & Sell", href: "/swap" },
] as const;

/** Storefront header: utility bar, logo + search + account actions, category nav. */
export async function Header() {
  const [categories, settings] = await Promise.all([navCategories(), getSettings()]);
  return (
    <header className={styles.header}>
      <div className={styles.util}>
        <div className={`container ${styles.utilInner}`}>
          <p className={styles.utilLeft}>
            <span>
              <Truck size={14} aria-hidden /> Free Accra delivery over {formatGHS(settings.delivery.freeThreshold)}
            </span>
            <span>7-day fault returns</span>
            <span>We swap, buy &amp; sell</span>
          </p>
          <p className={styles.utilRight}>
            <a href={`tel:${STORE.phoneE164}`}>
              <Phone size={14} aria-hidden /> {STORE.phoneDisplay}
            </a>
            <Link href="/track-order">
              <MapPin size={14} aria-hidden /> Track order
            </Link>
          </p>
        </div>
      </div>

      <div className={styles.main}>
        <div className={`container ${styles.mainInner}`}>
          <Link href="/" className={styles.logo} aria-label="techassure home">
            <Image src="/images/logo-wordmark-light.png" alt="techassure" width={145} height={34} priority />
          </Link>

          <form className={styles.search} role="search" action="/shop" method="get">
            <Search size={18} className={styles.searchIcon} aria-hidden />
            <input type="search" name="q" placeholder="Search for phones, laptops, accessories…" aria-label="Search products" />
            <button type="submit" aria-label="Search">
              <Search size={20} />
            </button>
          </form>

          <div className={styles.actions}>
            <SignInPopup />
            <Link href="/wishlist" className={styles.action}>
              <Heart size={26} strokeWidth={1.6} aria-hidden />
              <span className={styles.actionLabel}>Wishlist</span>
            </Link>
            <CartPopup />
          </div>
        </div>
      </div>

      <nav className={styles.nav} aria-label="Shop">
        <div className={`container ${styles.navInner}`}>
          <CategoryMegaMenu categories={categories} />
          <div className={styles.links}>
            {NAV.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
            <Link href="/shop?deals=1" className={styles.deals}>
              <Zap size={16} aria-hidden /> Deals
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
