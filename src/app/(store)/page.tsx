import { Clock } from "lucide-react";
import { DealSpotlight } from "@/components/home/DealSpotlight";
import { HeroSlider } from "@/components/home/HeroSlider";
import {
  BrandGrid,
  DealsAndNewsletter,
  OfferBanners,
  ProductRow,
  SwapPromo,
  TrustBar,
  UpgradeIdeas,
} from "@/components/home/HomeSections";
import { TrendingTabs } from "@/components/home/TrendingTabs";
import { homePageData } from "@/server/services/merchandising";
import { getSettings } from "@/server/services/settings";
import styles from "@/components/home/Home.module.css";

/** Re-render hourly so "Deals of the Day" rotates; admin edits also revalidate "/" immediately. */
export const revalidate = 3600;

/** Home page — section order chosen by the client (design 03 with the design 02 slider). */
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
        <TrendingTabs tabs={d.trending} />
        <DealSpotlight deals={d.dealsOfTheDay} />
        <ProductRow
          title="Best Deals"
          href="/shop?deals=1"
          items={d.bestDeals}
        />
        <OfferBanners
          flash={d.banners.flash}
          newArrival={d.banners.newArrival}
        />
        <ProductRow
          title="Recommended for You"
          href="/shop?category=accessories"
          items={d.recommended}
        />
        <UpgradeIdeas ideas={d.ideas} />
        <ProductRow
          title="Deals of the Day"
          href="/shop?deals=1"
          items={d.dayDeals}
          rail
          extra={
            <span className={styles.chip}>
              <Clock size={14} aria-hidden /> New picks every day
            </span>
          }
        />
        <SwapPromo swap={d.swap} />
        <DealsAndNewsletter />
      </div>
    </>
  );
}
