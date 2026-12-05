import type { CategorySlug, Condition } from "@/lib/types";

/**
 * Seed catalogue for the mock database.
 *
 * PRICES: only the items marked `// flyer` use techassure's own published
 * prices (from the shop's promo flyers). Everything else is a market-based
 * estimate (iStoreGH / Jiji, late 2026) for staff to confirm in the admin.
 * IMAGES: official manufacturer product renders, stored in /public/images/catalog.
 * Ratings are intentionally 0 until real customer reviews exist.
 */

/** [label, price, compareAtPrice | undefined, stock] */
type V = [string, number, number | undefined, number];

export type CatalogEntry = {
  name: string;
  brand: string;
  category: CategorySlug;
  condition: Condition;
  summary: string;
  description?: string;
  images: string[];
  colors?: string[];
  variants: V[];
  specs?: Record<string, string>;
  tags?: string[];
  featured?: boolean;
  rating?: number;
  reviews?: number;
  warrantyMonths?: number;
  ageDays?: number;
};

const img = (...names: string[]) => names.map((n) => `/images/catalog/${n}.png`);

const UK_USED_NOTE =
  "UK used units are inspected and graded before sale: battery health 85%+, Face ID / Touch ID, cameras, speakers and network all tested. Comes with a charging cable.";

export const CATALOG: CatalogEntry[] = [
  // ── iPhone 17 family ────────────────────────────────────────────────
  {
    name: "iPhone 17 Pro Max",
    brand: "Apple",
    category: "phones",
    condition: "new",
    summary: "eSIM, unlocked. A19 Pro, 48MP triple Fusion cameras and the longest iPhone battery life yet.",
    description:
      "The flagship iPhone with a forged aluminium unibody, 6.9-inch Super Retina XDR ProMotion display and A19 Pro chip.\n\nUnlocked eSIM model — works on MTN, Telecel and AT. Brand new, sealed in box with Apple warranty.",
    images: img("iphone-17-pro-max-orange"),
    colors: ["Cosmic Orange", "Deep Blue", "Silver"],
    variants: [
      ["256GB", 24500, undefined, 6], // flyer
      ["512GB", 26500, undefined, 4], // flyer
      ["1TB", 30500, undefined, 2],
    ],
    specs: { Display: '6.9" Super Retina XDR, 120Hz', Chip: "A19 Pro", Camera: "48MP Fusion ×3", SIM: "eSIM only, unlocked" },
    tags: ["iphone", "eSIM", "flagship"],
    featured: true,
    ageDays: 9,
  },
  {
    name: "iPhone 17 Pro",
    brand: "Apple",
    category: "phones",
    condition: "new",
    summary: "6.3-inch ProMotion, A19 Pro and pro camera system in a compact body. eSIM, unlocked.",
    images: img("iphone-17-pro-blue", "iphone-17-pro-silver"),
    colors: ["Deep Blue", "Silver", "Cosmic Orange"],
    variants: [
      ["256GB", 22000, undefined, 5],
      ["512GB", 24000, undefined, 3],
    ],
    specs: { Display: '6.3" Super Retina XDR, 120Hz', Chip: "A19 Pro", Camera: "48MP Fusion ×3", SIM: "eSIM only, unlocked" },
    tags: ["iphone", "eSIM"],
    featured: true,
    ageDays: 9,
  },
  {
    name: "iPhone Air",
    brand: "Apple",
    category: "phones",
    condition: "new",
    summary: "The thinnest iPhone ever — 5.6mm titanium design with A19 Pro. eSIM only.",
    images: img("iphone-air-skyblue"),
    colors: ["Sky Blue", "Space Black", "Cloud White", "Light Gold"],
    variants: [
      ["256GB", 19000, undefined, 3],
      ["512GB", 21000, undefined, 2],
    ],
    specs: { Display: '6.5" ProMotion', Chip: "A19 Pro", Thickness: "5.6mm", SIM: "eSIM only" },
    tags: ["iphone", "eSIM"],
    featured: true,
    ageDays: 10,
  },
  {
    name: "iPhone 17",
    brand: "Apple",
    category: "phones",
    condition: "new",
    summary: "ProMotion 120Hz comes to the standard iPhone, with 256GB base storage and A19.",
    images: img("iphone-17-black", "iphone-17-lavender", "iphone-17-sage"),
    colors: ["Black", "Lavender", "Sage", "Mist Blue", "White"],
    variants: [
      ["256GB", 15500, undefined, 7],
      ["512GB", 17500, undefined, 3],
    ],
    specs: { Display: '6.3" ProMotion, 120Hz', Chip: "A19", Camera: "48MP Dual Fusion" },
    tags: ["iphone"],
    ageDays: 11,
  },

  // ── iPhone 16 family ────────────────────────────────────────────────
  {
    name: "iPhone 16 Pro Max",
    brand: "Apple",
    category: "phones",
    condition: "uk-used",
    summary: "UK used, grade A. Titanium design, A18 Pro and 5x telephoto. Battery 88%+.",
    description: `6.9-inch Super Retina XDR display with Camera Control and A18 Pro.\n\n${UK_USED_NOTE}`,
    images: img("iphone-16-pro-max-desert"),
    colors: ["Desert Titanium", "Natural Titanium", "Black Titanium"],
    variants: [
      ["256GB", 13500, 14800, 4],
      ["512GB", 14800, 16000, 2],
    ],
    specs: { Display: '6.9" ProMotion', Chip: "A18 Pro", Camera: "48MP + 5x telephoto", Battery: "88%+" },
    tags: ["iphone", "uk used"],
    featured: true,
  },
  {
    name: "iPhone 16 Pro",
    brand: "Apple",
    category: "phones",
    condition: "uk-used",
    summary: "UK used, grade A. 6.3-inch titanium Pro with A18 Pro and Camera Control.",
    description: UK_USED_NOTE,
    images: img("iphone-16-pro-desert"),
    colors: ["Desert Titanium", "White Titanium"],
    variants: [
      ["128GB", 11000, undefined, 3],
      ["256GB", 12000, undefined, 3],
    ],
    specs: { Display: '6.3" ProMotion', Chip: "A18 Pro", Battery: "87%+" },
    tags: ["iphone", "uk used"],
  },
  {
    name: "iPhone 16",
    brand: "Apple",
    category: "phones",
    condition: "new",
    summary: "Brand new, sealed. A18, Camera Control and Apple Intelligence ready.",
    images: img("iphone-16-black", "iphone-16-teal"),
    colors: ["Black", "Teal", "Ultramarine", "Pink", "White"],
    variants: [
      ["128GB", 11500, undefined, 5],
      ["256GB", 12900, undefined, 3],
    ],
    specs: { Display: '6.1" Super Retina XDR', Chip: "A18", Camera: "48MP Fusion" },
    tags: ["iphone"],
  },
  {
    name: "iPhone 16e",
    brand: "Apple",
    category: "phones",
    condition: "new",
    summary: "The most affordable new iPhone — A18, 48MP camera and all-day battery.",
    images: img("iphone-16e-white"),
    colors: ["White", "Black"],
    variants: [
      ["128GB", 9000, undefined, 6],
      ["256GB", 10300, undefined, 3],
    ],
    specs: { Display: '6.1" OLED', Chip: "A18", Camera: "48MP" },
    tags: ["iphone"],
  },

  // ── Older iPhones (UK used) ─────────────────────────────────────────
  {
    name: "iPhone 15 Pro",
    brand: "Apple",
    category: "phones",
    condition: "uk-used",
    summary: "UK used. Titanium, A17 Pro and USB-C. A favourite swap upgrade.",
    description: UK_USED_NOTE,
    images: img("iphone-15-pro-natural"),
    colors: ["Natural Titanium", "Blue Titanium", "Black Titanium"],
    variants: [
      ["128GB", 8800, 9500, 4],
      ["256GB", 9600, undefined, 2],
    ],
    specs: { Display: '6.1" ProMotion', Chip: "A17 Pro", Port: "USB-C", Battery: "86%+" },
    tags: ["iphone", "uk used"],
  },
  {
    name: "iPhone 15",
    brand: "Apple",
    category: "phones",
    condition: "uk-used",
    summary: "UK used. Dynamic Island, 48MP camera and USB-C.",
    description: UK_USED_NOTE,
    images: img("iphone-15-blue"),
    colors: ["Blue", "Black", "Pink"],
    variants: [
      ["128GB", 6600, undefined, 5],
      ["256GB", 7300, undefined, 2],
    ],
    specs: { Display: '6.1" Super Retina XDR', Chip: "A16 Bionic", Port: "USB-C" },
    tags: ["iphone", "uk used"],
  },
  {
    name: "iPhone 14 Pro",
    brand: "Apple",
    category: "phones",
    condition: "uk-used",
    summary: "UK used. Always-On display, Dynamic Island and 48MP main camera.",
    description: UK_USED_NOTE,
    images: img("iphone-14-pro-black"),
    colors: ["Space Black", "Deep Purple", "Gold"],
    variants: [
      ["128GB", 6300, undefined, 3],
      ["256GB", 6900, undefined, 2],
    ],
    specs: { Display: '6.1" ProMotion', Chip: "A16 Bionic", Battery: "85%+" },
    tags: ["iphone", "uk used"],
  },
  {
    name: "iPhone 13 Pro",
    brand: "Apple",
    category: "phones",
    condition: "uk-used",
    summary: "UK used. ProMotion 120Hz and triple camera at a great price.",
    description: UK_USED_NOTE,
    images: img("iphone-13-pro-blue"),
    colors: ["Sierra Blue", "Graphite"],
    variants: [
      ["128GB", 4900, undefined, 2],
      ["256GB", 5400, undefined, 1],
    ],
    specs: { Display: '6.1" ProMotion', Chip: "A15 Bionic" },
    tags: ["iphone", "uk used"],
  },
  {
    name: "iPhone 13",
    brand: "Apple",
    category: "phones",
    condition: "uk-used",
    summary: "UK used. Reliable A15 performance and great battery life.",
    description: UK_USED_NOTE,
    images: img("iphone-13-midnight"),
    colors: ["Midnight", "Starlight", "Blue"],
    variants: [
      ["128GB", 4000, 4400, 6],
      ["256GB", 4500, undefined, 2],
    ],
    specs: { Display: '6.1" Super Retina XDR', Chip: "A15 Bionic" },
    tags: ["iphone", "uk used", "budget"],
  },
  {
    name: "iPhone 12",
    brand: "Apple",
    category: "phones",
    condition: "uk-used",
    summary: "UK used. 5G, OLED and Face ID — the best-value iPhone entry point.",
    description: UK_USED_NOTE,
    images: img("iphone-12-blue"),
    colors: ["Blue", "Black", "White"],
    variants: [
      ["64GB", 2700, undefined, 0],
      ["128GB", 2950, undefined, 4],
    ],
    specs: { Display: '6.1" OLED', Chip: "A14 Bionic", Network: "5G" },
    tags: ["iphone", "uk used", "budget"],
  },

  // ── Samsung ─────────────────────────────────────────────────────────
  {
    name: "Samsung Galaxy S25 Ultra",
    brand: "Samsung",
    category: "phones",
    condition: "new",
    summary: "Snapdragon 8 Elite, 200MP camera, built-in S Pen and Galaxy AI. Dual SIM.",
    images: img("galaxy-s25-ultra"),
    colors: ["Titanium Black", "Titanium Silverblue", "Titanium Gray"],
    variants: [
      ["12GB / 256GB", 16500, undefined, 4],
      ["12GB / 512GB", 18500, undefined, 2],
    ],
    specs: { Display: '6.9" QHD+ AMOLED 120Hz', Chip: "Snapdragon 8 Elite", Camera: "200MP + 50MP + 50MP + 10MP", SIM: "Dual SIM + eSIM" },
    tags: ["samsung", "android", "flagship"],
    featured: true,
  },
  {
    name: "Samsung Galaxy S25+",
    brand: "Samsung",
    category: "phones",
    condition: "new",
    summary: "Big 6.7-inch screen, flagship power and 45W fast charging.",
    images: img("galaxy-s25-plus"),
    colors: ["Navy", "Icyblue", "Silver Shadow"],
    variants: [["12GB / 256GB", 12500, undefined, 3]],
    specs: { Display: '6.7" QHD+ AMOLED', Chip: "Snapdragon 8 Elite", Charging: "45W" },
    tags: ["samsung", "android"],
  },
  {
    name: "Samsung Galaxy S25",
    brand: "Samsung",
    category: "phones",
    condition: "new",
    summary: "Compact flagship with Snapdragon 8 Elite and Galaxy AI.",
    images: img("galaxy-s25"),
    colors: ["Navy", "Icyblue", "Mint"],
    variants: [
      ["12GB / 128GB", 10500, undefined, 4],
      ["12GB / 256GB", 11300, undefined, 3],
    ],
    specs: { Display: '6.2" FHD+ AMOLED', Chip: "Snapdragon 8 Elite" },
    tags: ["samsung", "android"],
  },
  {
    name: "Samsung Galaxy S25 FE",
    brand: "Samsung",
    category: "phones",
    condition: "new",
    summary: "Flagship features for less — 50MP camera, 120Hz AMOLED and 7 years of updates.",
    images: img("galaxy-s25-fe"),
    colors: ["Navy", "Icyblue", "White"],
    variants: [["8GB / 256GB", 7600, undefined, 5]],
    specs: { Display: '6.7" AMOLED 120Hz', Camera: "50MP triple", Battery: "4,900mAh" },
    tags: ["samsung", "android"],
  },
  {
    name: "Samsung Galaxy S24 Ultra",
    brand: "Samsung",
    category: "phones",
    condition: "uk-used",
    summary: "UK used, grade A. Titanium, S Pen and 200MP camera — flagship for less.",
    description: "Tested and graded. Comes with S Pen and charging cable.",
    images: img("galaxy-s24-ultra"),
    colors: ["Titanium Black", "Titanium Gray"],
    variants: [["12GB / 256GB", 9000, 10200, 3]],
    specs: { Display: '6.8" QHD+ AMOLED', Chip: "Snapdragon 8 Gen 3", Camera: "200MP" },
    tags: ["samsung", "android", "uk used"],
  },
  {
    name: "Samsung Galaxy A56 5G",
    brand: "Samsung",
    category: "phones",
    condition: "new",
    summary: "Premium mid-ranger with 50MP OIS camera, 45W charging and 6 years of updates.",
    images: img("galaxy-a56"),
    colors: ["Awesome Lightgray", "Awesome Graphite", "Awesome Olive"],
    variants: [
      ["8GB / 128GB", 5200, 5600, 6],
      ["8GB / 256GB", 5700, undefined, 4],
    ],
    specs: { Display: '6.7" Super AMOLED 120Hz', Battery: "5,000mAh", Charging: "45W" },
    tags: ["samsung", "android", "budget"],
  },
  {
    name: "Samsung Galaxy A36 5G",
    brand: "Samsung",
    category: "phones",
    condition: "new",
    summary: "Big AMOLED screen, 5G and two-day battery at a friendly price.",
    images: img("galaxy-a36"),
    colors: ["Awesome Lime", "Awesome Black", "Awesome Lavender"],
    variants: [["8GB / 128GB", 4200, undefined, 8]],
    specs: { Display: '6.7" Super AMOLED', Battery: "5,000mAh" },
    tags: ["samsung", "android", "budget"],
  },

  // ── Laptops ─────────────────────────────────────────────────────────
  {
    name: 'MacBook Air 13" M4',
    brand: "Apple",
    category: "laptops",
    condition: "new",
    summary: "M4 chip, 16GB unified memory and up to 18 hours of battery. Fanless and silent.",
    images: img("macbook-air-13-skyblue", "macbook-air-13-midnight"),
    colors: ["Sky Blue", "Midnight", "Starlight", "Silver"],
    variants: [
      ["M4 · 16GB / 256GB", 17500, 18900, 4],
      ["M4 · 16GB / 512GB", 20500, undefined, 3],
      ["M4 · 24GB / 512GB", 23500, undefined, 1],
    ],
    specs: { Display: '13.6" Liquid Retina', Chip: "Apple M4 (10-core CPU)", Battery: "Up to 18 hrs", Weight: "1.24 kg" },
    tags: ["macbook", "laptop"],
    featured: true,
  },
  {
    name: 'MacBook Air 15" M4',
    brand: "Apple",
    category: "laptops",
    condition: "new",
    summary: "A bigger 15.3-inch canvas with the same silent M4 power and six-speaker sound.",
    images: img("macbook-air-15-starlight"),
    colors: ["Starlight", "Midnight", "Sky Blue", "Silver"],
    variants: [
      ["M4 · 16GB / 256GB", 21500, undefined, 2],
      ["M4 · 16GB / 512GB", 24500, undefined, 2],
    ],
    specs: { Display: '15.3" Liquid Retina', Chip: "Apple M4", Weight: "1.51 kg" },
    tags: ["macbook", "laptop"],
  },
  {
    name: 'MacBook Pro 14" M4',
    brand: "Apple",
    category: "laptops",
    condition: "new",
    summary: "Liquid Retina XDR, M4 / M4 Pro chips and up to 24 hours battery for serious work.",
    images: img("macbook-pro-14-black"),
    colors: ["Space Black", "Silver"],
    variants: [
      ["M4 · 16GB / 512GB", 29000, undefined, 2],
      ["M4 Pro · 24GB / 512GB", 37000, undefined, 1],
    ],
    specs: { Display: '14.2" Liquid Retina XDR', Ports: "3× Thunderbolt, HDMI, SDXC, MagSafe" },
    tags: ["macbook", "laptop", "pro"],
  },
  {
    name: 'MacBook Pro 16" M4 Pro',
    brand: "Apple",
    category: "laptops",
    condition: "new",
    summary: "The ultimate creator laptop — 16.2-inch XDR display and M4 Pro.",
    images: img("macbook-pro-16-silver"),
    colors: ["Silver", "Space Black"],
    variants: [["M4 Pro · 24GB / 512GB", 45000, undefined, 1]],
    specs: { Display: '16.2" Liquid Retina XDR', Chip: "Apple M4 Pro" },
    tags: ["macbook", "laptop", "pro"],
  },
  {
    name: "Dell XPS 14",
    brand: "Dell",
    category: "laptops",
    condition: "new",
    summary: "Premium 14-inch OLED touch display, Intel Core Ultra and an all-aluminium build.",
    images: img("dell-xps-14"),
    colors: ["Graphite"],
    variants: [["Core Ultra 7 · 32GB / 1TB", 32000, undefined, 1]],
    specs: { Display: '14" 3.2K OLED touch', CPU: "Intel Core Ultra 7", OS: "Windows 11" },
    tags: ["dell", "laptop", "windows"],
  },
  {
    name: "Dell 14 Laptop",
    brand: "Dell",
    category: "laptops",
    condition: "new",
    summary: "Everyday 14-inch laptop for school and work — fast SSD and fingerprint reader.",
    images: img("dell-14"),
    colors: ["Ice Blue"],
    variants: [
      ["Core 5 · 8GB / 512GB", 10500, 11500, 4],
      ["Core 7 · 16GB / 512GB", 12900, undefined, 2],
    ],
    specs: { Display: '14" FHD+', OS: "Windows 11", Extras: "Fingerprint reader" },
    tags: ["dell", "laptop", "windows", "students"],
  },
  {
    name: "Dell 16 Laptop",
    brand: "Dell",
    category: "laptops",
    condition: "new",
    summary: "Big 16-inch screen with number pad — ideal for spreadsheets and study.",
    images: img("dell-16"),
    colors: ["Ice Blue"],
    variants: [["Core 5 · 16GB / 512GB", 11800, undefined, 3]],
    specs: { Display: '16" FHD+', OS: "Windows 11", Keyboard: "Full-size with number pad" },
    tags: ["dell", "laptop", "windows", "students"],
  },

  // ── iPads ───────────────────────────────────────────────────────────
  {
    name: "iPad 11th Gen (A16)",
    brand: "Apple",
    category: "tablets",
    condition: "new",
    summary: "Wi-Fi only. 11-inch Liquid Retina display and A16 chip — mid-year promotion.",
    images: img("ipad-11-yellow"),
    colors: ["Yellow", "Blue", "Pink", "Silver"],
    variants: [
      ["128GB Wi-Fi", 5700, undefined, 6], // flyer
      ["256GB Wi-Fi", 7900, undefined, 3], // flyer
    ],
    specs: { Display: '11" Liquid Retina', Chip: "A16", Connectivity: "Wi-Fi 6" },
    tags: ["ipad", "tablet", "students"],
    featured: true,
    ageDays: 14,
  },
  {
    name: "iPad 10th Gen",
    brand: "Apple",
    category: "tablets",
    condition: "new",
    summary: "Wi-Fi only. 10.9-inch display, A14 Bionic and USB-C — mid-year promotion.",
    images: img("ipad-10-blue"),
    colors: ["Blue", "Silver", "Pink"],
    variants: [
      ["64GB Wi-Fi", 4900, undefined, 5], // flyer
      ["256GB Wi-Fi", 6500, undefined, 2], // flyer
    ],
    specs: { Display: '10.9" Liquid Retina', Chip: "A14 Bionic", Port: "USB-C" },
    tags: ["ipad", "tablet", "students"],
  },
  {
    name: 'iPad Pro 13" M4',
    brand: "Apple",
    category: "tablets",
    condition: "new",
    summary: "Ultra Retina XDR tandem OLED and M4 — the thinnest Apple product ever.",
    images: img("ipad-pro-13-silver"),
    colors: ["Silver", "Space Black"],
    variants: [["256GB Wi-Fi", 16500, undefined, 1]],
    specs: { Display: '13" Ultra Retina XDR OLED', Chip: "Apple M4" },
    tags: ["ipad", "tablet", "pro"],
  },
  {
    name: 'iPad Pro 11" M4',
    brand: "Apple",
    category: "tablets",
    condition: "uk-used",
    summary: "UK used, like new. Tandem OLED and M4 in the portable 11-inch size.",
    images: img("ipad-pro-11-black"),
    colors: ["Space Black"],
    variants: [["256GB Wi-Fi", 8500, undefined, 1]],
    specs: { Display: '11" Ultra Retina XDR OLED', Chip: "Apple M4" },
    tags: ["ipad", "tablet", "uk used"],
  },
  {
    name: "iPad mini (A17 Pro)",
    brand: "Apple",
    category: "tablets",
    condition: "new",
    summary: "The 8.3-inch iPad mini with A17 Pro and Apple Pencil Pro support.",
    images: img("ipad-mini-blue"),
    colors: ["Blue", "Purple", "Starlight", "Space Gray"],
    variants: [["128GB Wi-Fi", 7200, undefined, 2]],
    specs: { Display: '8.3" Liquid Retina', Chip: "A17 Pro" },
    tags: ["ipad", "tablet"],
  },

  // ── Audio ───────────────────────────────────────────────────────────
  {
    name: "AirPods Pro 3",
    brand: "Apple",
    category: "audio",
    condition: "new",
    summary: "Best-ever Active Noise Cancellation, heart-rate sensing and Live Translation.",
    images: img("airpods-pro-3"),
    colors: ["White"],
    variants: [["USB-C case", 3600, 3950, 10]],
    specs: { "Noise cancelling": "Active (ANC)", Battery: "Up to 8 hrs (ANC on)", "Water resistance": "IP57" },
    tags: ["airpods", "earbuds"],
    featured: true,
    ageDays: 12,
  },
  {
    name: "AirPods 4",
    brand: "Apple",
    category: "audio",
    condition: "new",
    summary: "Redesigned open-ear AirPods with USB-C. Optional Active Noise Cancellation.",
    images: img("airpods-4"),
    colors: ["White"],
    variants: [
      ["Standard", 2200, undefined, 8],
      ["With ANC", 2800, undefined, 5],
    ],
    specs: { Battery: "Up to 30 hrs with case", Port: "USB-C" },
    tags: ["airpods", "earbuds"],
  },
  {
    name: "AirPods Max (USB-C)",
    brand: "Apple",
    category: "audio",
    condition: "new",
    summary: "Over-ear high-fidelity audio with ANC and spatial audio.",
    images: img("airpods-max-blue"),
    colors: ["Blue", "Midnight", "Starlight", "Purple", "Orange"],
    variants: [["USB-C", 7500, undefined, 2]],
    specs: { Battery: "Up to 20 hrs", "Noise cancelling": "Active (ANC)" },
    tags: ["airpods", "headphones"],
  },

  // ── Accessories ─────────────────────────────────────────────────────
  {
    name: "Apple 20W USB-C Power Adapter",
    brand: "Apple",
    category: "accessories",
    condition: "new",
    summary: "Genuine Apple fast charger — 50% iPhone charge in about 30 minutes.",
    images: img("apple-20w-adapter"),
    variants: [["20W", 350, undefined, 25]],
    specs: { Output: "20W USB-C PD" },
    tags: ["charger", "iphone"],
    warrantyMonths: 6,
  },
  {
    name: "Apple MagSafe Charger",
    brand: "Apple",
    category: "accessories",
    condition: "new",
    summary: "Snap-on wireless charging for iPhone 12 and later, up to 25W on iPhone 16/17.",
    images: img("magsafe-charger"),
    variants: [["1m", 650, undefined, 12]],
    specs: { Compatibility: "iPhone 12 and later, AirPods" },
    tags: ["charger", "magsafe", "iphone"],
    warrantyMonths: 6,
  },
  {
    name: "Apple Pencil (USB-C)",
    brand: "Apple",
    category: "accessories",
    condition: "new",
    summary: "Precise, low-latency writing and drawing for iPad 10th/11th gen, Air and Pro.",
    images: img("apple-pencil-usbc"),
    variants: [["USB-C", 1350, undefined, 6]],
    specs: { Compatibility: "iPad with USB-C" },
    tags: ["ipad", "pencil", "students"],
    warrantyMonths: 6,
  },
];
