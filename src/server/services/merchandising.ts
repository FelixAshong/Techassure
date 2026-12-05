import "server-only";
import { percentOff } from "@/lib/money";
import { estimateTradeIn } from "@/lib/trade-in";
import { CATEGORIES, type StoreSettings } from "@/lib/types";
import { brands as BRAND_LOGOS } from "@/data/brands";
import { queryProducts, toCard } from "./catalog";
import { imageFit } from "./media";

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
      bleed: true,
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
      slug: "samsung-galaxy-s26-ultra",
      key: "Galaxy S26 Ultra",
      kicker: "Just in",
      title: "Galaxy S26 Ultra.",
      accent: "Ultra in every way.",
      text: "Samsung's flagship with the built-in S Pen and Galaxy AI. Sealed, with 1-year warranty.",
      cta: "Shop Galaxy S26",
      corner: true,
      /** Hero-only photo, already cropped at its right and bottom edges. */
      photo: "/images/products/galaxy-s26-ultra-hero.png",
    },
    {
      slug: "playstation-5-slim",
      key: "PlayStation 5 Slim",
      kicker: "Gaming",
      title: "PlayStation 5 Slim.",
      accent: "Game night, sorted.",
      text: "1TB in Disc or Digital edition, with the DualSense wireless controller in the box.",
      cta: "Shop PS5",
      rise: true,
      /** Hero-only photo; the product page keeps its own photos. */
      photo: "/images/products/ps5-hero.png",
    },
  ],
  ideas: [
    { title: "Campus Setup", slugs: ["macbook-air-13-m4", "airpods-4"], href: "/shop?category=laptops", count: { category: "laptops" } },
    { title: "Creator Kit", slugs: ["iphone-17-pro-max", "apple-20w-usb-c-power-adapter"], href: "/shop?q=pro", count: { q: "pro" } },
    { title: "Study on iPad", slugs: ["ipad-air-13-m4", "apple-magic-keyboard-for-ipad"], href: "/shop?category=tablets", count: { category: "tablets" } },
    { title: "Sound Corner", slugs: ["harman-kardon-onyx-studio-9", "beats-solo-pro"], href: "/shop?category=audio", count: { category: "audio" } },
    { title: "Under GH₵5,000", slugs: ["iphone-13", "samsung-galaxy-a36-5g"], href: "/shop?sort=price-asc", count: { max: 4999 } },
  ] as const,
  flashImage: "airpods-max-usb-c",
  newArrivalImage: "iphone-18-pro-max",
  /** "Deal of the Day" slides, in order. `look` picks the slide design: "split" is the light
      split with the blue slash and accessories, "bigprice" a huge price with the products on the right. */
  dealsOfTheDay: [
    { slug: "samsung-galaxy-z-fold7", look: "split", extras: ["beats-solo-pro", "airpods-pro-3"] },
    { slug: "iphone-18-pro-max", look: "bigprice", extras: ["airpods-max-usb-c", "airpods-pro-3"] },
    // "lineup": the split look with one group photo in place of the product and accessories.
    { slug: "macbook-pro-14-m6", look: "lineup", extras: [], photo: "/images/products/apple-family-hero.png" },
  ],
  /** Photo on the "Tested UK used" banner; the phones are cut off at its bottom edge. */
  ukUsedPhoto: "/images/products/iphone-uk-used-hero.png",
  /** Phone on the "Swap & upgrade" banner: product slug and which of its photos (Ultramarine). */
  swapImage: { slug: "iphone-16", photo: 2 },
  /** Typical trade-in shown on the swap banner (matches the /swap estimator). */
  swapExample: { model: "iPhone 13", storage: "128GB" },
  brandLogos: ["apple", "samsung", "lenovo", "jbl", "canon", "hp", "lg", "bose", "sony", "dell", "playstation", "xbox", "intel"],
} as const;

export type HeroSlide = {
  key: string;
  /** Wide product photo (laptops): shown larger so it doesn't look small. */
  wide?: boolean;
  /** Show only the top half of the product, cut off by the bottom of the slide (as on the flyers). */
  bleed?: boolean;
  /** Shown larger, standing on the bottom edge of the slide with its base cut off. */
  rise?: boolean;
  /** Photo already cropped at its right and bottom edges: pinned to the slide's bottom-right corner. */
  corner?: boolean;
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

export async function homePageData(settings: StoreSettings) {
  // `live` is active, in-stock products only, so anything picked below can be bought.
  const live = await queryProducts({ inStock: true, sort: "newest" });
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
        image: { src: "photo" in cfg ? cfg.photo : p.images[0], alt: p.name },
        off,
      },
    ];
  });

  const cards = live.map(toCard);
  const ukUsed = cards.filter((c) => c.condition === "uk-used");
  const deals = cards
    .filter((c) => c.originalPrice)
    .sort((a, b) => (percentOff(b.price, b.originalPrice) ?? 0) - (percentOff(a.price, a.originalPrice) ?? 0));
  // Deal of the Day products already have their own slide, so they are not repeated here.
  const spotlightSlugs = new Set<string>(SPOTLIGHT.dealsOfTheDay.map((d) => d.slug));
  const bestDeals = deals.filter((c) => !spotlightSlugs.has(c.slug)).slice(0, 12); // two rows of six on desktop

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

  // Each photo's measured empty space underneath (`foot`) lets the slide stand it on the card's edge.
  const footOf = async (src: string) => (await imageFit(src)).foot;
  const dealsOfTheDay = await Promise.all(
    SPOTLIGHT.dealsOfTheDay.flatMap((d) => {
      const p = product(d.slug);
      if (!p) return [];
      // the deal shows the product's main photo, not its card-only photo
      const card = { ...toCard(p), image: p.images[0] };
      return [
        (async () => ({
          look: d.look,
          product: card,
          productFoot: await footOf(card.image),
          summary: p.summary ?? "",
          extras: await Promise.all(
            d.extras.flatMap((s) => image(s) ?? []).map(async (img) => ({ ...img, foot: await footOf(img.src) })),
          ),
          photo: "photo" in d ? d.photo : undefined,
        }))(),
      ];
    }),
  );
  const dealIds = new Set(dealsOfTheDay.map((d) => d.product.id));
  // Flash offers + New Arrivals pair (design 02 "Floor & Reflection"). The flash headline is the
  // biggest real discount outside Deal of the Day; `fit` stands each photo on the floor line at one size.
  const offerBanners = async () => {
    const flashImg = image(SPOTLIGHT.flashImage);
    const newP = product(SPOTLIGHT.newArrivalImage);
    const newImg = image(SPOTLIGHT.newArrivalImage);
    const upTo = Math.max(0, ...deals.filter((c) => !dealIds.has(c.id)).map((c) => percentOff(c.price, c.originalPrice) ?? 0));
    const [flashFit, newFit] = await Promise.all([flashImg && imageFit(flashImg.src), newImg && imageFit(newImg.src)]);
    return {
      flash: flashImg && flashFit && { image: flashImg, fit: flashFit, upTo },
      newArrival:
        newP && newImg && newFit
          ? {
              image: newImg,
              fit: newFit,
              title: newP.name,
              from: Math.min(...newP.variants.filter((v) => v.stock > 0).map((v) => v.price)),
            }
          : undefined,
    };
  };
  const ukUsedPhones = ukUsed.filter((c) => c.category === "phones" && c.brand === "Apple");

  // Shop by category: each tile shows a featured (else the newest) in-stock product of that category.
  const categories = CATEGORIES.flatMap((c) => {
    const inCat = live.filter((p) => p.category === c.slug);
    if (!inCat.length) return [];
    const pick = inCat.find((p) => p.featured) ?? inCat[0];
    return [{ slug: c.slug, name: c.short, count: inCat.length, image: { src: pick.cardImage ?? pick.images[0], alt: "" } }];
  });

  // Each product appears in one row only: rows lower down skip what the spotlight and Best Deals show.
  const shown = new Set<string>([...dealIds, ...bestDeals.map((c) => c.id)]);
  const take = (list: typeof cards, n = 6) => {
    const out = list.filter((c) => !shown.has(c.id)).slice(0, n);
    out.forEach((c) => shown.add(c.id));
    return out;
  };
  const rows = {
    newArrivals: take(cards.filter((c) => c.condition === "new")),
    ukUsed: take(ukUsed),
    tvsAndAcs: take(cards.filter((c) => c.category === "televisions" || c.category === "air-conditioners")),
    laptops: take(cards.filter((c) => c.category === "laptops")),
    // Newest first: there are no reviews yet to rank by popularity.
    accessories: take(cards.filter((c) => ["accessories", "audio", "wearables", "gaming"].includes(c.category))),
  };

  return {
    slides,
    categories,
    rows,
    // Brand logos are a display strip only: no links.
    brands: SPOTLIGHT.brandLogos.flatMap((id) => BRAND_LOGOS.find((b) => b.id === id) ?? []),
    bestDeals,
    banners: await offerBanners(),
    ideas,
    offers: {
      swap: settings.announcement.enabled ? settings.announcement : undefined,
      swapImage: image(SPOTLIGHT.swapImage.slug, SPOTLIGHT.swapImage.photo),
      ukUsedFrom: ukUsedPhones.length ? Math.min(...ukUsedPhones.map((c) => c.price)) : undefined,
      ukUsedImage: { src: SPOTLIGHT.ukUsedPhoto, alt: "" },
    },
    dealsOfTheDay,
    swap: { upTo: swapUpTo, model: SPOTLIGHT.swapExample.model, fan: images([["iphone-16e"], ["iphone-17", 1], ["iphone-17-pro"], ["iphone-16-pro-max"]]) },
  };
}

export type HomePageData = Awaited<ReturnType<typeof homePageData>>;

