import "server-only";
import { formatGHS, percentOff } from "@/lib/money";
import { STORE } from "@/lib/store-info";
import { estimateTradeIn } from "@/lib/trade-in";
import type { StoreSettings } from "@/lib/types";
import { brands as BRAND_LOGOS } from "@/data/brands";
import { brandList, homeCollections, queryProducts, toCard } from "./catalog";

/**
 * What the home page promotes. Edit the slugs to change the slider, tiles and
 * spotlight; a missing or sold-out product is skipped (or replaced by a live one).
 */
const SPOTLIGHT = {
  /** [slug, image index] — the first image is used unless an index is given. */
  slides: {
    upgrade: [["macbook-pro-14-m4"], ["airpods-4"], ["iphone-17-pro"], ["ipad-mini-a17-pro"]],
    iphone: [["iphone-17-pro"], ["iphone-17", 1], ["iphone-17-pro-max"]],
    galaxy: [["samsung-galaxy-s25"], ["samsung-galaxy-s25-fe"], ["samsung-galaxy-s25-ultra"]],
  } as Record<string, [string, number?][]>,
  categories: [
    { title: "iPhone", text: "New & UK used, eSIM ready", slug: "iphone-17", href: "/shop?category=phones&brand=Apple" },
    { title: "Samsung", text: "Galaxy S & A series", slug: "samsung-galaxy-s25-ultra", href: "/shop?category=phones&brand=Samsung" },
    { title: "Laptops", text: "MacBook & Dell", slug: "macbook-air-13-m4", href: "/shop?category=laptops" },
    { title: "Audio", text: "AirPods & headphones", slug: "airpods-pro-3", href: "/shop?category=audio" },
    { title: "iPads", text: "For study & drawing", slug: "ipad-11th-gen-a16", href: "/shop?category=tablets" },
  ],
  ideas: [
    { title: "Campus Setup", slugs: ["macbook-air-13-m4", "airpods-4"], href: "/shop?category=laptops", count: { category: "laptops" } },
    { title: "Creator Kit", slugs: ["iphone-17-pro-max", "apple-magsafe-charger"], href: "/shop?q=pro", count: { q: "pro" } },
    { title: "Study on iPad", slugs: ["ipad-11th-gen-a16", "apple-pencil-usb-c"], href: "/shop?category=tablets", count: { category: "tablets" } },
    { title: "Audio Corner", slugs: ["airpods-max-usb-c", "airpods-pro-3"], href: "/shop?category=audio", count: { category: "audio" } },
    { title: "Under GH₵5,000", slugs: ["iphone-13", "samsung-galaxy-a36-5g"], href: "/shop?sort=price-asc", count: { max: 4999 } },
  ] as const,
  flashImage: "airpods-max-usb-c",
  newArrivalImage: "iphone-17-pro-max",
  dealOfTheDay: "iphone-16-pro-max",
  dealExtras: ["airpods-max-usb-c", "airpods-pro-3"],
  ukUsedImages: ["iphone-13", "iphone-15-pro"],
  /** Typical trade-in shown on the swap banner (matches the /swap estimator). */
  swapExample: { model: "iPhone 13", storage: "128GB" },
  brandLogos: ["apple", "samsung", "dell", "jbl", "lg", "tecno", "belkin"],
} as const;

export type HeroSlide = {
  key: string;
  kicker: string;
  title: string;
  accent: string;
  text: string;
  cta: string;
  href: string;
  note: string;
  layout: "spread" | "trio";
  images: { src: string; alt: string }[];
};

export type HomeTile = { title: string; text: string; image: string; href: string };

/** Picks a different set every day so "Deals of the Day" changes without staff input. */
function dailyPicks<T>(items: T[], n: number, day = Math.floor(Date.now() / 86_400_000)): T[] {
  if (items.length <= n) return items;
  const start = (day * 7) % items.length;
  return [...items.slice(start), ...items.slice(0, start)].slice(0, n);
}

export async function homePageData(settings: StoreSettings) {
  // `live` is active, in-stock products only, so anything picked below can be bought.
  const [collections, live, brandsInStock] = await Promise.all([homeCollections(), queryProducts({ inStock: true }), brandList()]);
  const bySlug = new Map(live.map((p) => [p.slug, p]));
  const product = (slug: string) => bySlug.get(slug);
  const image = (slug: string, i = 0) => {
    const p = product(slug);
    return p ? { src: p.images[i] ?? p.images[0], alt: p.name } : undefined;
  };
  const images = (list: readonly (readonly [string, number?])[]) => list.flatMap(([s, i]) => image(s, i) ?? []);
  const from = (slug: string) => {
    const p = product(slug);
    return p ? toCard(p).price : undefined;
  };

  const swapUpTo = estimateTradeIn({ ...SPOTLIGHT.swapExample, grade: "good", issues: [] })?.max ?? 0;
  const ip17pm = from("iphone-17-pro-max");
  const s25u = from("samsung-galaxy-s25-ultra");

  const slides: HeroSlide[] = [
    {
      key: "Smarter upgrade",
      kicker: "Next gen tech",
      title: "A Smarter Upgrade",
      accent: "Starts Here",
      text: `New & tested UK used phones, MacBooks and iPads in ${STORE.branches.map((b) => b.city).join(" and ")}.`,
      cta: "Shop the Latest",
      href: "/shop?sort=newest",
      note: "Bring your old phone, top up the rest",
      layout: "spread" as const,
      images: images(SPOTLIGHT.slides.upgrade),
    },
    {
      key: "iPhone 17 Pro Max",
      kicker: "New arrival",
      title: "iPhone 17 Pro Max",
      accent: ip17pm ? `From ${formatGHS(ip17pm)}` : "In stock now",
      text: "A19 Pro chip, 48MP triple camera, eSIM unlocked. In stock at UPSA and KNUST.",
      cta: "Order Now",
      href: "/product/iphone-17-pro-max",
      note: `Swap your iPhone 13, save up to ${formatGHS(swapUpTo)}`,
      layout: "trio" as const,
      images: images(SPOTLIGHT.slides.iphone),
    },
    {
      key: "Galaxy S25 Ultra",
      kicker: "Galaxy AI is here",
      title: "Galaxy S25 Ultra",
      accent: "Built-in S Pen",
      text: `200MP camera and 12GB RAM. Brand new with warranty${s25u ? `, from ${formatGHS(s25u)}` : ""}.`,
      cta: "Shop Samsung",
      href: "/shop?category=phones&brand=Samsung",
      note: "Pay with MoMo or card",
      layout: "trio" as const,
      images: images(SPOTLIGHT.slides.galaxy),
    },
  ].filter((s) => s.images.length >= 2);

  const categories: HomeTile[] = SPOTLIGHT.categories.flatMap((c) => {
    const img = image(c.slug);
    return img ? [{ title: c.title, text: c.text, image: img.src, href: c.href }] : [];
  });

  const cards = live.map(toCard);
  const ukUsed = cards.filter((c) => c.condition === "uk-used");
  const deals = cards
    .filter((c) => c.originalPrice)
    .sort((a, b) => (percentOff(b.price, b.originalPrice) ?? 0) - (percentOff(a.price, a.originalPrice) ?? 0));
  const bestDeals = deals.slice(0, 6);
  const shown = new Set(bestDeals.map((c) => c.id));

  const ideas = SPOTLIGHT.ideas.map((idea) => {
    const c = idea.count as { category?: string; q?: string; max?: number };
    const count = live.filter(
      (p) =>
        (!c.category || p.category === c.category) &&
        (!c.q || p.name.toLowerCase().includes(c.q)) &&
        (!c.max || toCard(p).price <= c.max),
    ).length;
    return { title: idea.title, href: idea.href, count, images: idea.slugs.flatMap((s) => image(s) ?? []) };
  });

  const dealProduct = product(SPOTLIGHT.dealOfTheDay);
  const dealCard = dealProduct ? toCard(dealProduct) : deals[0];
  const ukUsedPhones = ukUsed.filter((c) => c.category === "phones" && c.brand === "Apple");

  return {
    slides,
    categories,
    trending: [
      { label: "New Products", items: collections.newArrivals },
      { label: "Best Selling", items: collections.bestSellers },
      { label: "UK used", items: ukUsed.slice(0, 5), more: { label: "All UK used phones", href: "/shop?condition=uk-used" } },
    ],
    brands: SPOTLIGHT.brandLogos.flatMap((id) => BRAND_LOGOS.find((b) => b.id === id) ?? []).map((b) => {
      const name = brandsInStock.find((x) => x.toLowerCase() === b.name.toLowerCase());
      return { ...b, href: name ? `/shop?brand=${encodeURIComponent(name)}` : `/shop?q=${encodeURIComponent(b.name)}` };
    }),
    bestDeals,
    banners: { flash: image(SPOTLIGHT.flashImage), newArrival: image(SPOTLIGHT.newArrivalImage) },
    recommended: collections.accessories.slice(0, 6),
    ideas,
    offers: {
      swap: settings.announcement.enabled ? settings.announcement : undefined,
      swapImage: image(SPOTLIGHT.ukUsedImages[0]),
      ukUsedFrom: ukUsedPhones.length ? Math.min(...ukUsedPhones.map((c) => c.price)) : undefined,
      ukUsedImage: image(SPOTLIGHT.ukUsedImages[1]),
    },
    dealOfTheDay: dealCard
      ? {
          product: dealCard,
          summary: product(dealCard.slug)?.summary ?? "",
          extras: SPOTLIGHT.dealExtras.flatMap((s) => image(s) ?? []),
        }
      : undefined,
    dayDeals: dailyPicks(
      cards.filter((c) => !shown.has(c.id) && c.id !== dealCard?.id),
      6,
    ),
    swap: { upTo: swapUpTo, model: SPOTLIGHT.swapExample.model, fan: images([["iphone-16e"], ["iphone-17", 1], ["iphone-17-pro"], ["iphone-16-pro-max"]]) },
  };
}

export type HomePageData = Awaited<ReturnType<typeof homePageData>>;
