import Image from "next/image";
import Link from "next/link";
import {
  BatteryMedium,
  Gamepad2,
  Headphones,
  Laptop,
  MapPin,
  Plug,
  RefreshCcw,
  Search,
  Smartphone,
  Tablet,
  Watch,
} from "lucide-react";
import { STORE } from "@/lib/store-info";
import { CartPopup } from "./CartPopup";
import { SignInPopup } from "./SignInPopup";
import styles from "./Header.module.css";

/** Category menu with icons (header design 10 "Branch Desk"). */
const NAV = [
  { label: "iPhone", href: "/shop?category=phones&brand=Apple", Icon: Smartphone },
  { label: "Samsung", href: "/shop?category=phones&brand=Samsung", Icon: Smartphone },
  { label: "Laptops", href: "/shop?category=laptops", Icon: Laptop },
  { label: "iPads", href: "/shop?category=tablets", Icon: Tablet },
  { label: "Watches", href: "/shop?category=wearables", Icon: Watch },
  { label: "Audio", href: "/shop?category=audio", Icon: Headphones },
  { label: "Gaming", href: "/shop?category=gaming", Icon: Gamepad2 },
  { label: "Accessories", href: "/shop?category=accessories", Icon: Plug },
  { label: "UK used", href: "/shop?condition=uk-used", Icon: BatteryMedium },
  { label: "Swap & Sell", href: "/swap", Icon: RefreshCcw },
] as const;

/**
 * Storefront header, chosen by the client:
 * - promo strip from header design 08 "Flyer Sky";
 * - logo row (logo, wide search, Track / Account / Cart) from header design 09;
 * - category menu with icons from header design 10.
 */
export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.strip}>
        <b>MEGA SALES</b>
        <span>Real price drops on phones, laptops &amp; audio · 1-year warranty on new devices</span>
        <Link href="/shop?deals=1">Shop deals ›</Link>
      </div>

      <div className={styles.logoRow}>
        <div className={`container ${styles.main}`}>
          <Link href="/" className={styles.logo} aria-label="techassure home">
            <Image src="/images/logo-wordmark-light.png" alt="techassure" width={145} height={34} priority />
            <span className={styles.slogan}>{STORE.slogan}</span>
          </Link>

          <form className={styles.search} role="search" action="/shop" method="get">
            <Search size={18} className={styles.searchIcon} aria-hidden />
            <input type="search" name="q" placeholder="Search 70+ phones, laptops & accessories" aria-label="Search products" />
            <button type="submit">Search</button>
          </form>

          <div className={styles.actions}>
            <Link href="/track-order" className={styles.action}>
              <MapPin size={22} strokeWidth={1.8} aria-hidden />
              <span>Track</span>
            </Link>
            <SignInPopup stacked />
            <CartPopup stacked />
          </div>
        </div>
      </div>

      <nav className={styles.nav} aria-label="Shop">
        <div className={`container ${styles.navRow}`}>
          {NAV.map(({ label, href, Icon }) => (
            <Link key={href} href={href}>
              <Icon size={17} aria-hidden /> {label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
