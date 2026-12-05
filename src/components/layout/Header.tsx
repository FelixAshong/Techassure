import Image from "next/image";
import Link from "next/link";
import { MapPin, Search } from "lucide-react";
import { STORE } from "@/lib/store-info";
import { categoryMenus } from "@/server/services/navigation";
import { CartPopup } from "./CartPopup";
import { CategoryNav } from "./CategoryNav";
import { SignInPopup } from "./SignInPopup";
import styles from "./Header.module.css";

/**
 * Storefront header, chosen by the client:
 * - promo strip from header design 08 "Flyer Sky";
 * - logo row (logo, wide search, Track / Account / Cart) from header design 09;
 * - category menu with icons from header design 10, opening the dropdown from menu design 04.
 */
export async function Header() {
  const menus = await categoryMenus();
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
            <input type="search" name="q" placeholder="Search phones, laptops & accessories" aria-label="Search products" />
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

      <CategoryNav menus={menus} />
    </header>
  );
}
