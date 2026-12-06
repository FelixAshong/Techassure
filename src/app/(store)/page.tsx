import { DealSpotlight } from "@/components/home/DealSpotlight";
import { HeroSlider } from "@/components/home/HeroSlider";
import {
  BrandGrid,
  OfferBanners,
  ProductRow,
  ShopByCategory,
  SwapPromo,
  TrustBar,
  UpgradeIdeas,
} from "@/components/home/HomeSections";
import { Newsletter } from "@/components/layout/Newsletter";
import { homePageData } from "@/server/services/merchandising";
import { getSettings } from "@/server/services/settings";
import styles from "@/components/home/Home.module.css";

/** Re-render hourly so stock and prices stay current; admin edits also revalidate "/" immediately. */
export const revalidate = 3600;

/**
 * Home page (design 03 with the design 02 slider), laid out from Baymard / NN/g homepage research:
 * categories near the top, visible rows instead of tabs, deal rows hold only real discounts,
 * each product appears in one row only. The sign-up band sits on the home page only, not on every page.
 */
export default async function HomePage() {
  const settings = await getSettings();
  const d = await homePageData(settings);
  return (
    <>
      {/* On desktop the hero and trust bar fill the first screen together. */}
      <div className={styles.fold}>
        <HeroSlider slides={d.slides} offers={d.offers} />
        <TrustBar freeThreshold={settings.delivery.freeThreshold} />
      </div>
      <div className={`container ${styles.body}`}>
        <BrandGrid brands={d.brands} />
        <ShopByCategory categories={d.categories} />
        <DealSpotlight deals={d.dealsOfTheDay} />
        <ProductRow title="Best Deals" href="/shop?deals=1" items={d.bestDeals} />
        <ProductRow title="New Arrivals" href="/shop?sort=newest" items={d.rows.newArrivals} />
        <ProductRow title="Used" href="/shop?condition=uk-used" items={d.rows.ukUsed} />
        <OfferBanners {...d.banners} />
        <ProductRow title="TVs & Air Conditioners" href="/shop" items={d.rows.tvsAndAcs} />
        <ProductRow title="Laptops & Computers" href="/shop?category=laptops" items={d.rows.laptops} />
        <ProductRow title="Accessories & Audio" href="/shop" items={d.rows.accessories} />
        <UpgradeIdeas ideas={d.ideas} />
        <SwapPromo swap={d.swap} />
      </div>
      <Newsletter />
    </>
  );
}
