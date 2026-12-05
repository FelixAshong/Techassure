import "server-only";
import { percentOff } from "@/lib/money";
import { estimateTradeIn } from "@/lib/trade-in";
import type { StoreSettings } from "@/lib/types";
import { brands as BRAND_LOGOS } from "@/data/brands";
import { brandList, homeCollections, queryProducts, toCard } from "./catalog";

/**
 * What the home page promotes. Edit the slugs to change the slider, tiles and
 * spotlight; a missing or sold-out product is skipped (or replaced by a live one).
 */
const SPOTLIGHT = {
  /** One product per slide. The price and discount come from the product's live variants. */
  heroSlides: [
    {
      slug: "iphone-18-pro-max",
      key: "iPhone 18 Pro Max",
      kicker: "New arrival",
      title: "iPhone 18 Pro Max.",
      accent: "Pro, in every way.",
      text: "256GB in eSIM, physical-SIM or network-locked versions. Sealed, with 1-year warranty, at UPSA and KNUST.",
      cta: "Order Now",
    },
    {
      slug: "macbook-pro-14-m6",
      key: "MacBook Pro M6",
      kicker: "Just landed",
      title: "MacBook Pro M6.",
      accent: "Power that lasts.",
      text: "12-core CPU, 1TB SSD and a 14-inch Liquid Retina XDR display. Up to 32GB memory.",
      cta: "Shop MacBook Pro",
      wide: true,
    },
    {
      slug: "samsung-galaxy-z-fold7",
      key: "Galaxy Z Fold7",
      kicker: "Mega sale",
      title: "Galaxy Z Fold7.",
      accent: "Unfold more.",
      text: "Samsung's thinnest Fold yet, with an 8-inch inner screen, 200MP camera and Galaxy AI.",
      cta: "Grab the Deal",
    },
    {
      slug: "playstation-5-slim",
      key: "PlayStation 5 Slim",
      kicker: "Gaming",
      title: "PlayStation 5 Slim.",
      accent: "Game night, sorted.",
      text: "1TB in Disc or Digital edition, with the DualSense wireless controller in the box.",
      cta: "Shop PS5",
    },
  ],
  categories: [
    { title: "iPhones", text: "New & UK used, eSIM ready", slug: "iphone-17", href: "/shop?category=phones&brand=Apple" },
    { title: "Gaming", text: "PS5 consoles & games", slug: "playstation-5-slim", href: "/shop?category=gaming" },
    { title: "Laptops", text: "MacBook & Dell", slug: "macbook-air-13-m4", href: "/shop?category=laptops" },
    { title: "iPads", text: "For study & drawing", slug: "ipad-11th-gen-a16", href: "/shop?category=tablets" },
    { title: "Watches", text: "Apple Watch Series & Ultra", slug: "apple-watch-series-12", href: "/shop?category=wearables" },
    { title: "Sounds", text: "Speakers, AirPods & headphones", slug: "harman-kardon-onyx-studio-9", href: "/shop?category=audio" },
    { title: "Samsung", text: "Galaxy S, A & Z series", slug: "samsung-galaxy-s25-ultra", href: "/shop?category=phones&brand=Samsung" },
    { title: "Televisions", text: "Samsung 4K smart TVs", slug: "samsung-55-crystal-uhd-u8000f-4k-smart-tv", href: "/shop?category=televisions" },
    { title: "Air Conditioners", text: "Inverter split ACs", slug: "samsung-15hp-inverter-split-air-conditioner", href: "/shop?category=air-conditioners" },
    { title: "Accessories", text: "Chargers, cases & Pencil", slug: "apple-magsafe-charger", href: "/shop?category=accessories" },
  ],
  ideas: [
    { title: "Campus Setup", slugs: ["macbook-air-13-m4", "airpods-4"], href: "/shop?category=laptops", count: { category: "laptops" } },
    { title: "Creator Kit", slugs: ["iphone-17-pro-max", "apple-magsafe-charger"], href: "/shop?q=pro", count: { q: "pro" } },
    { title: "Study on iPad", slugs: ["ipad-air-13-m4", "apple-pencil-usb-c"], href: "/shop?category=tablets", count: { category: "tablets" } },
    { title: "Sound Corner", slugs: ["harman-kardon-onyx-studio-9", "beats-solo-pro"], href: "/shop?category=audio", count: { category: "audio" } },
    { title: "Under GH₵5,000", slugs: ["iphone-13", "samsung-galaxy-a36-5g"], href: "/shop?sort=price-asc", count: { max: 4999 } },
  ] as const,
  flashImage: "airpods-max-usb-c",
  newArrivalImage: "iphone-18-pro-max",
  dealOfTheDay: "samsung-galaxy-z-fold7",
  dealExtras: ["beats-solo-pro", "airpods-pro-3"],
  ukUsedImages: ["iphone-13", "iphone-15-pro"],
  /** Typical trade-in shown on the swap banner (matches the /swap estimator). */
  swapExample: { model: "iPhone 13", storage: "128GB" },
  brandLogos: ["apple", "samsung", "dell", "jbl", "lg", "tecno", "belkin"],
} as const;

export type HeroSlide = {
  key: string;
  /** Wide product photo (laptops): shown larger so it doesn't look small. */
  wide?: boolean;
  kicker: string;
  title: string;
  accent: string;
  text: string;
  cta: string;
  href: string;
  /** Lowest in-stock price, and what it was before the sale. */
  price: number;
  was?: number;
  image: { src: string; alt: string };
  /** Largest discount across the product's variants, 0 when nothing is on sale. */
  off: number;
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

  const swapUpTo = estimateTradeIn({ ...SPOTLIGHT.swapExample, grade: "good", issues: [] })?.max ?? 0;
  const slides: HeroSlide[] = SPOTLIGHT.heroSlides.flatMap((cfg) => {
    const p = product(cfg.slug);
    if (!p) return [];
    const { price, originalPrice: was } = toCard(p);
    const off = Math.max(0, ...p.variants.map((v) => percentOff(v.price, v.compareAtPrice) ?? 0));
    return [
      {
        ...cfg,
        href: `/product/${p.slug}`,
        price,
        was,
        image: { src: p.images[0], alt: p.name },
        off,
      },
    ];
  });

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
