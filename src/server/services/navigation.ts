import "server-only";
import { PRICE_PRESETS } from "@/components/shop/params";
import type { Product } from "@/lib/types";
import { primaryVariant, queryProducts } from "./catalog";

/** One link in the category dropdown ("Families & Promo", menu design 04). */
export type MenuLink = { label: string; href: string; note?: string };

export type CategoryMenu = {
  title: string;
  href: string;
  total: number;
  families: MenuLink[];
  conditions: MenuLink[];
  /** Storage sizes for phones and tablets; price ranges for everything else. */
  refine: { title: "By storage" | "By price"; links: MenuLink[]; pills: boolean };
  deal?: { name: string; slug: string; price: number; was?: number; image: string };
};

type Family = (p: Product) => [label: string, query: string];

/** Header categories that open a dropdown, keyed by their header label. */
const MENUS: { label: string; href: string; match: (p: Product) => boolean; family: Family; storage?: boolean }[] = [
  {
    label: "iPhone",
    href: "/shop?category=phones&brand=Apple",
    match: (p) => p.category === "phones" && p.brand === "Apple",
    family: (p) => {
      if (/iPhone Air/.test(p.name)) return ["iPhone Air", "q=iPhone Air"];
      const n = p.name.match(/iPhone (\d+)/)?.[1];
      return n ? [`iPhone ${n} series`, `q=iPhone ${n}`] : [p.name, `q=${p.name}`];
    },
    storage: true,
  },
  {
    label: "Samsung",
    href: "/shop?category=phones&brand=Samsung",
    match: (p) => p.brand === "Samsung",
    family: (p) => (/Galaxy Z/.test(p.name) ? ["Galaxy Z foldables", "q=Galaxy Z"] : /Galaxy S/.test(p.name) ? ["Galaxy S series", "q=Galaxy S"] : ["Galaxy A series", "q=Galaxy A"]),
    storage: true,
  },
  {
    label: "Laptops",
    href: "/shop?category=laptops",
    match: (p) => p.category === "laptops",
    family: (p) => {
      for (const line of ["MacBook Air", "MacBook Pro", "iMac"]) if (p.name.startsWith(line)) return [line, `q=${line}`];
      return [`${p.brand} laptops`, `brand=${p.brand}`];
    },
  },
  {
    label: "iPads",
    href: "/shop?category=tablets",
    match: (p) => p.category === "tablets",
    family: (p) => {
      for (const line of ["iPad Pro", "iPad Air", "iPad mini"]) if (p.name.startsWith(line)) return [line, `q=${line}`];
      return ["iPad", "q=iPad Gen"];
    },
    storage: true,
  },
  {
    label: "Watches",
    href: "/shop?category=wearables",
    match: (p) => p.category === "wearables",
    family: (p) => (/Ultra/.test(p.name) ? ["Apple Watch Ultra", "q=Watch Ultra"] : /Series/.test(p.name) ? ["Apple Watch Series", "q=Watch Series"] : [`${p.brand} watches`, `brand=${p.brand}`]),
  },
  {
    label: "Sounds",
    href: "/shop?category=audio",
    match: (p) => p.category === "audio",
    family: (p) => (p.name.startsWith("AirPods") ? ["AirPods", "q=AirPods"] : [p.brand, `brand=${p.brand}`]),
  },
  {
    label: "Gaming",
    href: "/shop?category=gaming",
    match: (p) => p.category === "gaming",
    family: (p) => (/PlayStation/.test(p.name) ? ["PlayStation", "q=PlayStation"] : [p.brand, `brand=${p.brand}`]),
  },
  {
    label: "TVs",
    href: "/shop?category=televisions",
    match: (p) => p.category === "televisions",
    family: (p) => [`${p.brand} TVs`, `brand=${p.brand}`],
  },
  {
    label: "Air con",
    href: "/shop?category=air-conditioners",
    match: (p) => p.category === "air-conditioners",
    family: (p) => [`${p.brand} air conditioners`, `brand=${p.brand}`],
  },
  {
    label: "Accessories",
    href: "/shop?category=accessories",
    match: (p) => p.category === "accessories",
    family: (p) => (/Adapter|Charger/.test(p.name) ? ["Chargers", "q=charger"] : /Pencil/.test(p.name) ? ["Apple Pencil", "q=Pencil"] : [p.brand, `brand=${p.brand}`]),
  },
  {
    label: "UK used",
    href: "/shop?condition=uk-used",
    match: (p) => p.condition === "uk-used",
    family: (p) =>
      /iPhone/.test(p.name) ? ["UK used iPhones", "q=iPhone"] : /iPad/.test(p.name) ? ["UK used iPads", "q=iPad"] : p.brand === "Samsung" ? ["UK used Samsung", "brand=Samsung"] : [p.brand, `brand=${p.brand}`],
  },
];

const join = (base: string, query: string) => `${base}&${query.replace(/ /g, "%20")}`;
const SIZE = /\b(\d+)(GB|TB)\b/;
const bytes = (s: string) => Number(s.match(SIZE)?.[1] ?? 0) * (s.endsWith("TB") ? 1024 : 1);

/** Dropdown content for every header category, from live in-stock products. */
export async function categoryMenus(): Promise<Record<string, CategoryMenu>> {
  const live = await queryProducts({ inStock: true, sort: "newest" });
  const out: Record<string, CategoryMenu> = {};

  for (const m of MENUS) {
    const list = live.filter(m.match);
    if (!list.length) continue;

    // Families with brand-new stock come first (newest first), then used-only ones by price.
    const families = new Map<string, MenuLink & { from: number; top: number; newest: string }>();
    for (const p of list) {
      const [label, query] = m.family(p);
      const price = primaryVariant(p).price;
      const top = Math.max(...p.variants.map((v) => v.price));
      const newest = p.condition === "new" ? p.createdAt : "";
      const f = families.get(label);
      if (f) Object.assign(f, { from: Math.min(f.from, price), top: Math.max(f.top, top), newest: newest > f.newest ? newest : f.newest });
      else families.set(label, { label, href: join(m.href, query), from: price, top, newest });
    }

    const count = (f: (p: Product) => boolean) => list.filter(f).length;
    const onSale = count((p) => p.variants.some((v) => v.compareAtPrice && v.compareAtPrice > v.price));
    const conditions: MenuLink[] = [
      { label: "Brand new", href: join(m.href, "condition=new"), note: String(count((p) => p.condition === "new")) },
      { label: "UK used, tested", href: join(m.href, "condition=uk-used"), note: String(count((p) => p.condition === "uk-used")) },
      { label: "On sale", href: join(m.href, "deals=1"), note: String(onSale) },
    ].filter((c) => c.note !== "0" && !(m.label === "UK used" && c.label !== "On sale"));

    // Labels like "12GB / 256GB" also carry RAM; storage starts at 64GB.
    const sizes = [...new Set(list.flatMap((p) => p.variants.flatMap((v) => v.label.match(new RegExp(SIZE, "g")) ?? [])))]
      .filter((s) => bytes(s) >= 64)
      .sort((a, b) => bytes(a) - bytes(b));
    const refine: CategoryMenu["refine"] =
      m.storage && sizes.length > 1
        ? { title: "By storage", pills: true, links: sizes.map((s) => ({ label: s, href: join(m.href, `q=${s}`) })) }
        : {
            title: "By price",
            pills: false,
            links: PRICE_PRESETS.filter((r) => r.id !== "all").flatMap((r) => {
              const n = list.filter((p) => {
                const price = primaryVariant(p).price;
                return (r.min === undefined || price >= r.min) && (r.max === undefined || price <= r.max); // same bounds as the shop filter
              }).length;
              return n ? [{ label: r.label, href: join(m.href, `price=${r.id}`), note: String(n) }] : [];
            }),
          };

    const saving = (p: Product) => {
      const v = primaryVariant(p);
      return v.compareAtPrice ? v.compareAtPrice - v.price : 0;
    };
    const best = [...list].sort((a, b) => saving(b) - saving(a))[0];
    const v = primaryVariant(best);

    out[m.label] = {
      title: m.label,
      href: m.href,
      total: list.length,
      families: [...families.values()]
        .sort((a, b) => b.newest.localeCompare(a.newest) || b.top - a.top)
        .slice(0, 8)
        .map(({ label, href, from }) => ({ label, href, note: `from GH₵${from.toLocaleString("en-GH")}` })),
      conditions,
      refine,
      deal: { name: best.name, slug: best.slug, price: v.price, was: v.compareAtPrice, image: best.images[0] },
    };
  }
  return out;
}
