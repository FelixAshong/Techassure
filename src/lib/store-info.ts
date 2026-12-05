import type { DeliveryConfig, StoreSettings } from "./types";

/** Business facts shown across the site. Single source of truth. */
export const STORE = {
  name: "techassure",
  tagline: "Phones, laptops & accessories — we swap, buy & sell.",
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
    { city: "Accra", place: "Opposite Sel Filling Station, UPSA" },
    { city: "Kumasi", place: "Ayeduase Gate, KNUST" },
  ],
  /** Use "#" for accounts that don't exist yet; the footer hides them. */
  socials: {
    instagram: "https://www.instagram.com/techassureltd/",
    tiktok: "#",
    snapchat: "#",
    facebook: "#",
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
