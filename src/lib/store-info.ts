import type { DeliveryConfig, StoreSettings } from "./types";

/** Business facts shown across the site. Single source of truth. */
export const STORE = {
  name: "techassure",
  tagline: "Phones, laptops & accessories — we swap, buy & sell.",
  /** The slogan printed under the logo on the shop's flyers. */
  slogan: "Life ahead, get assured!!",
  phoneDisplay: "057 227 3425",
  phoneE164: "+233572273425",
  whatsapp: "https://wa.me/233572273425",
  address: "Sel Filling Station, UPSA",
  city: "Accra",
  country: "Ghana",
  hours: "Mon – Sat · 9:00am – 7:00pm",
  email: "Techassureltd@gmail.com",
  instagramHandle: "@techassureltd",
  branches: [
    { city: "Accra", place: "Opposite Sel Filling Station (UPSA, Accra)", note: "UPSA, Madina" },
    { city: "Kumasi", place: "Ayeduase Gate (KNUST)", note: "Adjacent the new Victory Towers hostel" },
  ],
  /** "Search techassure Ltd on Google Maps / Uber / Bolt / Yango" (from the shop's posts). */
  mapsSearch: "techassure Ltd",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=techassure%20Ltd",
  /** Mobile money account customers pay into (shown in the footer). */
  payment: {
    momoDisplay: "020 396 1054",
    momoE164: "+233203961054",
    accountName: "Michael Kumi Larbi",
    /** Logos in /public/images/payments. */
    networks: [
      { name: "MTN MoMo", logo: "/images/payments/mtn-momo.webp" },
      { name: "Telecel Cash", logo: "/images/payments/telecel-cash.webp" },
      { name: "AT Money", logo: "/images/payments/at-money.webp" },
    ],
  },
  /** Use "#" for accounts that don't exist yet; the footer hides them. */
  socials: {
    instagram: "https://www.instagram.com/techassureltd/",
    tiktok: "#",
    snapchat: "#",
    facebook: "https://www.facebook.com/techassureltd",
    x: "https://x.com/techassureltd",
  },
} as const;

/**
 * Default delivery pricing (GH₵). Live values are stored in settings and
 * edited in Admin → Settings; free delivery applies within Greater Accra.
 */
export const DEFAULT_DELIVERY: DeliveryConfig = {
  pickupFee: 0,
  freeThreshold: 5000,
  fees: { "Greater Accra": 40, default: 80 },
};

export const DEFAULT_SETTINGS: StoreSettings = {
  delivery: DEFAULT_DELIVERY,
  announcement: {
    enabled: true,
    title: "Swap",
    highlight: "& Upgrade",
    text: "Get an instant trade-in estimate",
    ctaLabel: "Get estimate",
    href: "/swap",
  },
};

export const GHANA_REGIONS: Record<string, string[]> = {
  "Greater Accra": ["Accra", "Madina", "East Legon", "Tema", "Adenta", "Spintex", "Kasoa", "Dansoman"],
  Ashanti: ["Kumasi", "Obuasi", "Ejisu"],
  Western: ["Takoradi", "Sekondi", "Tarkwa"],
  Eastern: ["Koforidua", "Nkawkaw"],
  Central: ["Cape Coast", "Winneba"],
  Northern: ["Tamale", "Yendi"],
  Volta: ["Ho", "Hohoe"],
  "Upper East": ["Bolgatanga"],
  "Upper West": ["Wa"],
  Bono: ["Sunyani"],
};

export const MOMO_NETWORKS = ["MTN MoMo", "Telecel Cash", "AT Money"] as const;

/** A branch's city names it, e.g. "Kumasi". */
export type BranchCity = (typeof STORE.branches)[number]["city"];
export const BRANCH_CITIES = STORE.branches.map((b) => b.city) as [BranchCity, ...BranchCity[]];

/** The pickup branch for an order; orders placed before branches could be chosen were all Accra. */
export const branchFor = (city?: string) => STORE.branches.find((b) => b.city === city) ?? STORE.branches[0];

/** First three digits of a Ghana number for each network (numbers keep their prefix when ported, so this is a best guess). */
const MOMO_PREFIXES: Record<(typeof MOMO_NETWORKS)[number], string[]> = {
  "MTN MoMo": ["024", "025", "053", "054", "055", "059"],
  "Telecel Cash": ["020", "050"],
  "AT Money": ["026", "027", "056", "057"],
};

/** The mobile money network a Ghana phone number most likely belongs to. */
export function momoNetworkFor(phone: string): (typeof MOMO_NETWORKS)[number] | undefined {
  const local = phone.replace(/[^\d+]/g, "").replace(/^\+233/, "0");
  return MOMO_NETWORKS.find((n) => MOMO_PREFIXES[n].includes(local.slice(0, 3)));
}
