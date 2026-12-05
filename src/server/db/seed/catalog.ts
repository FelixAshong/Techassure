import type { CategorySlug, Condition } from "@/lib/types";

/**
 * Seed catalogue for the mock database.
 *
 * PRICES: only the items marked `// flyer` use techassure's own published
 * prices (from the shop's promo flyers). Everything else is a market-based
 * estimate (iStoreGH / Jiji, late 2026) for staff to confirm in the admin.
 * IMAGES: official manufacturer product renders, stored in /public/images/products.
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
  /** Photo for product cards only. */
  cardImage?: string;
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

const img = (...names: string[]) => names.map((n) => `/images/products/${n}.png`);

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
    images: img("iphone-17-pro-deepblue", "iphone-17-pro-silver-2"),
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
    images: img("iphone-air-skyblue", "iphone-air-colours"),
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
    images: img("iphone-17-black", "iphone-17-lavender-2", "iphone-17-sage"),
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
    images: img("iphone-16-black", "iphone-16-teal", "iphone-16-ultramarine"),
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
    images: img("galaxy-s24-ultra", "galaxy-s24-ultra-black", "galaxy-s24-ultra-gray", "galaxy-s24-ultra-yellow", "galaxy-s24-ultra-colours"),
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
      ["128GB · Wi-Fi only", 5700, undefined, 6], // flyer
      ["256GB · Wi-Fi only", 7900, undefined, 3], // flyer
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
      ["64GB · Wi-Fi only", 4900, undefined, 5], // flyer
      ["256GB · Wi-Fi only", 6500, undefined, 2], // flyer
    ],
    specs: { Display: '10.9" Liquid Retina', Chip: "A14 Bionic", Port: "USB-C" },
    tags: ["ipad", "tablet", "students"],
  },
  {
    name: 'iPad Pro 11" M4',
    brand: "Apple",
    category: "tablets",
    condition: "uk-used",
    summary: "UK used, like new. Tandem OLED and M4 in the portable 11-inch size.",
    images: img("ipad-pro-11-black"),
    colors: ["Space Black"],
    variants: [["256GB · Wi-Fi only", 8500, undefined, 1]],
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
    variants: [["128GB · Wi-Fi only", 7200, undefined, 2]],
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
  },

  // ── From @techassureltd flyers, Nov–Dec 2026 (prices as posted) ─────
  {
    name: "iPhone 18 Pro Max",
    brand: "Apple",
    category: "phones",
    condition: "new",
    summary: "The newest iPhone. 256GB in eSIM, physical-SIM or network-locked versions, sealed with 1-year warranty.",
    description:
      "Brand new iPhone 18 Pro Max, sealed in box with a 1-year warranty.\n\nChoose eSIM (unlocked), physical SIM, or the network-locked eSIM version at a lower price. Ask us which networks the locked model supports before you buy.",
    images: img("iphone-18-pro-max-colours", "iphone-18-pro-max-burgundy-pair", "iphone-18-pro-max-silver-pair", "iphone-18-pro-max-glacier-blue-pair", "iphone-18-pro-max-black-pair", "iphone-18-pro-max-3d", "iphone-18-pro-max-3d-flat"),
    cardImage: "/images/products/iphone-18-pro-max-card.png",
    colors: ["Burgundy", "Silver", "Glacier Blue", "Black"],
    variants: [
      ["256GB · eSIM", 17999, 19500, 5], // flyer
      ["256GB · Physical SIM", 18900, 21000, 4], // flyer
      ["256GB · eSIM Locked", 12000, 14500, 3], // flyer
    ],
    specs: { Storage: "256GB", SIM: "eSIM, physical SIM or locked eSIM", Warranty: "1 year" },
    tags: ["iphone", "eSIM", "flagship", "mega sales"],
    featured: true,
    ageDays: 2,
  },
  {
    name: "iPhone 14",
    brand: "Apple",
    category: "phones",
    condition: "uk-used",
    summary: "UK used, 128GB. Tested and graded, with a 1-year warranty.",
    description: UK_USED_NOTE,
    images: img("iphone-14-midnight"),
    colors: ["Midnight"],
    variants: [["128GB", 4800, undefined, 4]], // flyer
    specs: { Display: '6.1" Super Retina XDR', Chip: "A15 Bionic", Storage: "128GB" },
    tags: ["iphone", "uk used", "budget"],
    ageDays: 6,
  },
  {
    name: "Samsung Galaxy Z Fold7",
    brand: "Samsung",
    category: "phones",
    condition: "new",
    summary: "Samsung's thinnest Fold. A big 8-inch inner screen, 200MP camera and Galaxy AI.",
    images: img("galaxy-z-fold7", "galaxy-z-fold7-mint"),
    colors: ["Jet Black", "Blue Shadow", "Silver Shadow", "Mint"],
    variants: [
      ["256GB", 13999, 16500, 3], // flyer (Mega Sales)
      ["512GB", 16999, undefined, 2], // flyer (Black Friday)
    ],
    specs: { "Main screen": '8.0" Dynamic AMOLED 2X', Camera: "200MP wide", Warranty: "1 year" },
    tags: ["samsung", "foldable", "galaxy ai", "mega sales"],
    featured: true,
    ageDays: 5,
  },
  {
    name: "Samsung Galaxy S26 Ultra",
    brand: "Samsung",
    category: "phones",
    condition: "new",
    summary: "512GB Galaxy S26 Ultra with built-in S Pen, 200MP camera and Galaxy AI.",
    images: img("galaxy-s26-ultra-black", "galaxy-s26-ultra-violet", "galaxy-s26-ultra-silver"),
    colors: ["Black", "Violet", "Silver"],
    variants: [["512GB", 13500, undefined, 3]], // flyer
    specs: { Storage: "512GB", Camera: "200MP wide", "S Pen": "Built in", Warranty: "1 year" },
    tags: ["samsung", "galaxy ai", "s pen", "mega sales"],
    featured: true,
    ageDays: 5,
  },
  {
    name: 'iPad Pro 13" M5',
    brand: "Apple",
    category: "tablets",
    condition: "new",
    summary: "The M5 iPad Pro with Ultra Retina XDR tandem OLED. Wi-Fi or Wi-Fi + Cellular.",
    images: img("ipad-pro-13-m5-spaceblack"),
    colors: ["Space Black", "Silver"],
    variants: [
      ["256GB · Wi-Fi only", 15000, undefined, 2], // flyer
      ["256GB · Wi-Fi + Cellular", 16500, undefined, 2], // flyer
    ],
    specs: { Display: '13" Ultra Retina XDR', Chip: "Apple M5", Warranty: "1 year" },
    tags: ["ipad", "tablet", "pro"],
    ageDays: 4,
  },
  {
    name: 'iPad Air 13" M4',
    brand: "Apple",
    category: "tablets",
    condition: "new",
    summary: "The big-screen iPad Air with the M4 chip. Great for study, notes and drawing.",
    images: img("ipad-air-13-blue", "ipad-air-13-purple"),
    colors: ["Blue", "Purple", "Starlight", "Space Grey"],
    variants: [
      ["128GB · Wi-Fi only", 10500, undefined, 3], // flyer
      ["256GB · Wi-Fi only", 12800, undefined, 2], // flyer
    ],
    specs: { Display: '13" Liquid Retina', Chip: "Apple M4", Warranty: "1 year" },
    tags: ["ipad", "tablet", "students"],
    ageDays: 4,
  },
  {
    name: "MacBook Pro M5 Pro",
    brand: "Apple",
    category: "laptops",
    condition: "new",
    summary: "M5 Pro MacBook Pro with Liquid Retina XDR. 14-inch with 2TB or 16-inch with 1TB.",
    images: img("macbook-pro-m5-pro-black", "macbook-pro-m5-pro-pair"),
    colors: ["Space Black", "Silver"],
    variants: [
      ['14" · 15-core CPU, 16-core GPU · 24GB / 2TB', 29000, undefined, 1], // flyer
      ['16" · 18-core CPU, 20-core GPU · 24GB / 1TB', 32000, undefined, 1], // flyer
    ],
    specs: { Chip: "Apple M5 Pro", Memory: "24GB unified", Display: "Liquid Retina XDR", Warranty: "1 year" },
    tags: ["macbook", "laptop", "pro"],
    featured: true,
    ageDays: 3,
  },
  {
    name: 'MacBook Pro 14" M6',
    brand: "Apple",
    category: "laptops",
    condition: "new",
    summary: "The new M6 MacBook Pro: 12-core CPU, 12-core GPU, 1TB and a 14-inch Liquid Retina XDR display.",
    images: img("macbook-pro-m6-black", "macbook-pro-14-black"),
    colors: ["Space Black", "Silver"],
    variants: [
      ["M6 · 16GB / 1TB", 25499, undefined, 2], // flyer
      ["M6 · 24GB / 1TB", 28499, undefined, 2], // flyer
      ["M6 · 32GB / 1TB", 32000, undefined, 1], // flyer
    ],
    specs: { Chip: "Apple M6, 12-core CPU, 12-core GPU", Storage: "1TB SSD", Display: '14" Liquid Retina XDR', Warranty: "1 year" },
    tags: ["macbook", "laptop", "pro"],
    featured: true,
    ageDays: 1,
  },
  {
    name: 'iMac 24" M4',
    brand: "Apple",
    category: "laptops",
    condition: "new",
    summary: "All-in-one 24-inch 4.5K iMac with M4, 16GB memory and 256GB storage.",
    images: img("imac-24-m4-blue", "imac-24-m4-silver"),
    colors: ["Blue", "Silver", "Green", "Pink", "Yellow", "Orange", "Purple"],
    variants: [["M4 · 16GB / 256GB", 21800, undefined, 1]], // flyer (Black Friday)
    specs: { Display: '24" 4.5K Retina', Chip: "Apple M4", Memory: "16GB", Warranty: "1 year" },
    tags: ["imac", "desktop", "mac"],
    ageDays: 8,
  },
  {
    name: "Dell XPS 13",
    brand: "Dell",
    category: "laptops",
    condition: "new",
    summary: "Compact premium laptop with Intel Core i5, 8GB, 512GB SSD and a touch display.",
    images: img("dell-xps-13"),
    colors: ["Platinum"],
    variants: [["Core i5 · 8GB / 512GB · Touch", 10500, 12500, 2]], // flyer (Mega Sales)
    specs: { Processor: "Intel Core i5", Memory: "8GB", Storage: "512GB SSD", Display: '13.4" touch', Warranty: "1 year" },
    tags: ["dell", "laptop", "students", "mega sales"],
    ageDays: 5,
  },
  {
    name: "Acer Nitro V 15",
    brand: "Acer",
    category: "laptops",
    condition: "new",
    summary: "Gaming laptop with Intel Core i5, RTX 4060 graphics, 16GB RAM and 512GB SSD.",
    images: img("acer-nitro-v"),
    colors: ["Obsidian Black"],
    variants: [["Core i5 · RTX 4060 · 16GB / 512GB", 10499, 12500, 2]], // flyer (Mega Sales)
    specs: { Processor: "Intel Core i5", Graphics: "NVIDIA GeForce RTX 4060", Memory: "16GB", Storage: "512GB SSD", Warranty: "1 year" },
    tags: ["acer", "gaming", "laptop", "mega sales"],
    ageDays: 5,
  },
  {
    name: "Apple Watch Ultra 4",
    brand: "Apple",
    category: "wearables",
    condition: "new",
    summary: "The toughest Apple Watch: titanium case, the brightest display and multi-day battery.",
    images: img("apple-watch-ultra-4"),
    colors: ["Natural Titanium", "Black Titanium"],
    variants: [["49mm · GPS + Cellular", 9000, 9800, 3]], // flyer (Mega Sales)
    specs: { Case: "49mm titanium", Connectivity: "GPS + Cellular", Warranty: "1 year" },
    tags: ["apple watch", "smartwatch", "mega sales"],
    featured: true,
    ageDays: 5,
  },
  {
    name: "Apple Watch Series 12",
    brand: "Apple",
    category: "wearables",
    condition: "new",
    summary: "The latest Apple Watch, in 42mm or 46mm.",
    images: img("apple-watch-series-12"),
    colors: ["Jet Black", "Rose Gold", "Silver"],
    variants: [
      ["42mm", 5700, undefined, 4], // flyer
      ["46mm", 6700, undefined, 3], // flyer
    ],
    specs: { Sizes: "42mm, 46mm", Warranty: "1 year" },
    tags: ["apple watch", "smartwatch"],
    ageDays: 7,
  },
  {
    name: "Beats Solo Pro",
    brand: "Beats",
    category: "audio",
    condition: "new",
    summary: "Wireless on-ear headphones with active noise cancelling. Black, Ivory or Grey.",
    images: img("beats-solo-pro-black", "beats-solo-pro-ivory", "beats-solo-pro-grey"),
    colors: ["Black", "Ivory", "Grey"],
    variants: [["Wireless ANC", 3499, undefined, 6]], // flyer (Black Friday)
    specs: { Type: "On-ear, wireless", "Noise cancelling": "Active (ANC)", Warranty: "1 year" },
    tags: ["beats", "headphones"],
    ageDays: 8,
  },
  {
    name: "Harman Kardon Onyx Studio 9",
    brand: "Harman Kardon",
    category: "audio",
    condition: "new",
    summary: "Iconic round Bluetooth speaker with room-filling sound. Black or Grey.",
    images: img("harman-kardon-onyx-studio-9"),
    colors: ["Black", "Grey"],
    variants: [["Bluetooth speaker", 2499, undefined, 5]], // flyer (Black Friday)
    specs: { Type: "Portable Bluetooth speaker", Warranty: "1 year" },
    tags: ["speaker", "harman kardon"],
    ageDays: 8,
  },
  {
    name: "JBL Tune 520BT",
    brand: "JBL",
    category: "audio",
    condition: "new",
    summary: "Lightweight wireless on-ear headphones with JBL Pure Bass and up to 57 hours of battery.",
    images: img("jbl-tune-520bt-blue"),
    colors: ["Blue", "Black"],
    variants: [["Wireless", 850, undefined, 8]], // estimate: shown on Instagram without a price
    specs: { Type: "On-ear, wireless", Battery: "Up to 57 hrs", Warranty: "1 year" },
    tags: ["jbl", "headphones", "students"],
    ageDays: 10,
  },
  {
    name: "PlayStation 5 Slim",
    brand: "Sony",
    category: "gaming",
    condition: "new",
    summary: "PS5 Slim with 1TB storage. Disc or Digital edition, with DualSense controller.",
    images: img("ps5-slim-disc", "ps5-slim-digital"),
    colors: ["White"],
    variants: [
      ["1TB · Disc edition", 8700, undefined, 3], // flyer (Black Friday)
      ["1TB · Digital edition", 8000, undefined, 3], // flyer (Black Friday)
    ],
    specs: { Storage: "1TB SSD", Controller: "DualSense wireless", Warranty: "1 year" },
    tags: ["playstation", "ps5", "console"],
    featured: true,
    ageDays: 3,
  },
  {
    name: "Samsung 55\" Crystal UHD U8000F 4K Smart TV",
    brand: "Samsung",
    category: "televisions",
    condition: "new",
    summary: "55-inch 4K Crystal UHD smart TV with Tizen OS, slim metal design and built-in apps.",
    images: img("samsung-crystal-uhd-55"),
    colors: ["Black"],
    variants: [["55-inch · 2025 model", 7499, undefined, 4]], // estimate
    specs: { Screen: "55\" Crystal UHD", Resolution: "4K (3840 × 2160)", "Smart TV": "Tizen OS", Warranty: "1 year" },
    tags: ["samsung", "tv", "television", "4k", "smart tv"],
    ageDays: 2,
  },
  {
    name: "Samsung 1.5HP Inverter Split Air Conditioner",
    brand: "Samsung",
    category: "air-conditioners",
    condition: "new",
    summary: "Wall-mount 1.5HP split AC with digital inverter for fast, energy-saving cooling.",
    images: img("samsung-ac-1-5hp"),
    colors: ["White"],
    variants: [["1.5HP · Cooling only", 6999, undefined, 4]], // estimate
    specs: { Capacity: "1.5HP", Type: "Wall-mount split, inverter", Mode: "Cooling only", Warranty: "1 year" },
    tags: ["samsung", "ac", "air conditioner", "aircon", "split"],
    ageDays: 2,
  },
];
