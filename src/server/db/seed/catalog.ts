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
      ["256GB · Physical SIM", 24500, undefined, 4], // flyer
      ["256GB · eSIM", 23500, undefined, 2],
      ["512GB · Physical SIM", 26500, undefined, 3], // flyer
      ["512GB · eSIM", 25500, undefined, 1],
      ["1TB · Physical SIM", 30500, undefined, 1],
      ["1TB · eSIM", 29500, undefined, 1],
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
      ["256GB · Physical SIM", 22000, undefined, 3],
      ["256GB · eSIM", 21000, undefined, 2],
      ["512GB · Physical SIM", 24000, undefined, 2],
      ["512GB · eSIM", 23000, undefined, 1],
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
      ["256GB · eSIM", 19000, undefined, 3],
      ["512GB · eSIM", 21000, undefined, 2],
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
      ["256GB · Physical SIM", 15500, undefined, 4],
      ["256GB · eSIM", 14800, undefined, 3],
      ["512GB · Physical SIM", 17500, undefined, 2],
      ["512GB · eSIM", 16800, undefined, 1],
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
      ["128GB · Unlocked", 4000, 4400, 4],
      ["128GB · Locked", 3500, undefined, 2],
      ["256GB · Unlocked", 4500, undefined, 2],
    ],
    specs: { Display: '6.1" Super Retina XDR', Chip: "A15 Bionic" },
    tags: ["iphone", "uk used", "budget"],
  },
  {
    name: "iPhone 12 Pro Max",
    brand: "Apple",
    category: "phones",
    condition: "uk-used",
    summary: "UK used. 6.7\" Super Retina XDR, triple camera with LiDAR, 5G and a stainless steel frame.",
    description: UK_USED_NOTE,
    // Product-page photos per colour are on the way (the page says "Photos coming soon" until then).
    images: [],
    cardImage: "/images/products/iphone-12-pro-max-colours.png",
    colors: ["Pacific Blue", "Graphite", "Gold", "Silver"],
    // Prices sit within the Dec 2026 Accra market for UK used units (about GH₵3,900–5,000).
    variants: [
      ["128GB · Unlocked", 4300, undefined, 2],
      ["128GB · Locked", 3800, undefined, 1],
      ["256GB · Unlocked", 4700, undefined, 2],
      ["512GB · Unlocked", 5200, undefined, 1],
    ],
    specs: {
      Display: '6.7" Super Retina XDR OLED',
      Chip: "A14 Bionic",
      Camera: "12MP wide, ultra wide and 2.5x telephoto + LiDAR",
      Network: "5G",
      "Face ID": "Yes",
    },
    tags: ["iphone", "uk used"],
  },
  {
    name: "iPhone 12",
    brand: "Apple",
    category: "phones",
    condition: "uk-used",
    summary: "UK used. 5G, OLED and Face ID — the best-value iPhone entry point.",
    description: UK_USED_NOTE,
    // Product-page photos, named by colour so choosing a colour shows its photos.
    images: img(
      "iphone-12-black", "iphone-12-black-pair", "iphone-12-black-camera", "iphone-12-black-front",
      "iphone-12-blue-duo", "iphone-12-blue-pair", "iphone-12-blue-camera", "iphone-12-blue-front", "iphone-12-blue-screen",
    ),
    cardImage: "/images/products/iphone-12-colours.png",
    colors: ["Blue", "Black"],
    variants: [
      ["64GB · Unlocked", 2700, undefined, 0],
      ["128GB · Unlocked", 2950, undefined, 3],
      ["128GB · Locked", 2500, undefined, 1],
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
    summary: "Wi-Fi only, all colours. 11-inch Liquid Retina display and A16 chip — reduction sale.",
    images: img("ipad-11-yellow"),
    colors: ["Yellow", "Blue", "Pink", "Silver"],
    variants: [
      ["128GB · Wi-Fi only", 5200, 5700, 4], // Threads "reduction sale" (was the earlier flyer price)
      ["128GB · Wi-Fi + Cellular", 6700, undefined, 2],
      ["256GB · Wi-Fi only", 6200, 7900, 3], // Threads "reduction sale" (was the earlier flyer price)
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

  // ── From @techassureltd flyers, Nov–Dec 2026 (prices as posted) ─────
  {
    name: "iPhone 18 Pro Max",
    brand: "Apple",
    category: "phones",
    condition: "new",
    summary: "The newest iPhone. 256GB in eSIM, physical-SIM or network-locked versions, sealed with 1-year warranty.",
    description:
      "Brand new iPhone 18 Pro Max, sealed in box with a 1-year warranty.\n\nChoose eSIM (unlocked), physical SIM, or the network-locked eSIM version at a lower price. Ask us which networks the locked model supports before you buy.",
    // Named by colour so the gallery groups them; the colour line-up is for cards only (cardImage).
    images: img(
      "iphone-18-pro-max-burgundy-pair", "iphone-18-pro-max-silver-pair", "iphone-18-pro-max-glacier-blue-pair",
      "iphone-18-pro-max-glacier-blue-3d", "iphone-18-pro-max-glacier-blue-3d-flat", "iphone-18-pro-max-black-pair",
    ),
    cardImage: "/images/products/iphone-18-pro-max-card.png",
    colors: ["Burgundy", "Silver", "Glacier Blue", "Black"],
    variants: [
      ["256GB · eSIM · Unlocked", 17999, 19500, 5], // flyer
      ["256GB · Physical SIM · Unlocked", 18900, 21000, 4], // flyer
      ["256GB · eSIM · Locked", 12000, 14500, 3], // flyer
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
      ["128GB · Wi-Fi + Cellular", 12000, undefined, 1],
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

  // ── Range expansion, Dec 2026 ───────────────────────────────────────
  // Sources: techassure's own Threads posts where marked `// techassure`; otherwise the
  // listed price at Jumia Ghana (`// jumia`) or Jiji (`// jiji`) on 2026-12-05, or an
  // `// est` estimate (US price × ~14.4 GH₵ plus margin). Staff should confirm in the admin.
  // IMAGES: new items use generated "photo coming soon" tiles until official photos are added.

  // Gaming
  {
    name: "PlayStation 5 Standard (Used)",
    brand: "Sony",
    category: "gaming",
    condition: "uk-used",
    summary: "Neatly used PS5 Standard (disc edition) with one DualSense controller. Tested and ready to play.",
    description: "Neatly used PlayStation 5 Standard with one controller, cables included.\n\nEvery console is tested before sale: disc drive, ports, Wi-Fi, controller and fan noise.",
    images: img("ps5-standard-used"),
    colors: ["White"],
    variants: [["825GB · 1 controller", 6000, undefined, 2]], // techassure
    specs: { Storage: "825GB SSD", Controller: "1 × DualSense", Edition: "Disc", Warranty: "1 year" },
    tags: ["playstation", "ps5", "console", "used"],
    featured: true,
    ageDays: 4,
  },
  {
    name: "PlayStation 5 Pro",
    brand: "Sony",
    category: "gaming",
    condition: "new",
    summary: "The most powerful PS5 — 2TB SSD, upgraded GPU and PSSR upscaling for sharper 4K at high frame rates.",
    images: img("ps5-pro"),
    colors: ["White"],
    variants: [["2TB · Digital edition", 15500, undefined, 2]], // jiji
    specs: { Storage: "2TB SSD", Memory: "16GB GDDR6", Upscaling: "PSSR", Output: "Up to 8K" },
    tags: ["playstation", "ps5", "console"],
  },
  {
    name: "DualSense Wireless Controller",
    brand: "Sony",
    category: "gaming",
    condition: "new",
    summary: "Official PS5 controller with haptic feedback, adaptive triggers and built-in mic.",
    images: img("dualsense-controller"),
    colors: ["White", "Midnight Black", "Cosmic Red", "Galactic Purple"],
    variants: [["Standard", 1800, undefined, 10]], // jumia
    specs: { Compatibility: "PS5, PC", Battery: "Rechargeable, USB-C", Features: "Haptics, adaptive triggers" },
    tags: ["playstation", "ps5", "controller"],
  },
  {
    name: "DualSense Edge Wireless Controller",
    brand: "Sony",
    category: "gaming",
    condition: "new",
    summary: "Pro PS5 controller with swappable stick modules, back buttons and custom profiles.",
    images: img("dualsense-edge"),
    colors: ["White"],
    variants: [["With carry case", 2600, undefined, 3]], // jiji
    specs: { Compatibility: "PS5, PC", Extras: "Back buttons, trigger stops", Case: "Included" },
    tags: ["playstation", "ps5", "controller"],
  },
  {
    name: "Xbox Series X",
    brand: "Microsoft",
    category: "gaming",
    condition: "new",
    summary: "4K gaming at up to 120 fps with a 1TB SSD, Quick Resume and Game Pass.",
    images: img("xbox-series-x"),
    colors: ["Black"],
    variants: [["1TB · Disc edition", 7999, undefined, 2]], // est (Jiji asks 5,500–6,000, mostly used)
    specs: { Storage: "1TB SSD", Resolution: "4K, up to 120 fps", Drive: "4K Blu-ray" },
    tags: ["xbox", "console"],
  },
  {
    name: "Nintendo Switch 2",
    brand: "Nintendo",
    category: "gaming",
    condition: "new",
    summary: "Bigger 7.9-inch 1080p screen, magnetic Joy-Con 2 and 4K on the TV. Play at home or on the go.",
    images: img("nintendo-switch-2"),
    colors: ["Black"],
    variants: [["256GB", 7999, undefined, 2]], // est
    specs: { Screen: '7.9" 1080p, 120Hz', Storage: "256GB", "TV output": "Up to 4K" },
    tags: ["nintendo", "switch", "console"],
  },
  {
    name: "EA Sports FC 27 (PS5)",
    brand: "EA Sports",
    category: "gaming",
    condition: "new",
    summary: "The new season of football — Ultimate Team, Career Mode and Clubs. PS5 disc.",
    images: img("ea-fc-27-ps5"),
    variants: [["PS5 disc", 750, undefined, 8]], // est (other PS5 titles list at ~700)
    specs: { Platform: "PS5", Format: "Disc", Players: "1–4 local, online" },
    tags: ["playstation", "ps5", "game", "football", "fifa"],
  },
  {
    name: "Grand Theft Auto VI (PS5)",
    brand: "Rockstar Games",
    category: "gaming",
    condition: "new",
    summary: "Rockstar's return to Vice City with Lucia and Jason — the biggest open world yet. PS5 disc.",
    images: img("gta-6-ps5"),
    variants: [["PS5 disc", 1100, undefined, 6]], // est (US$69.99 × ~14.4 plus margin)
    specs: { Platform: "PS5", Format: "Disc", Genre: "Open-world action", Rating: "Mature 17+" },
    tags: ["playstation", "ps5", "game", "gta", "rockstar"],
    featured: true,
  },

  // Televisions
  {
    name: "LG UA85 4K UHD Smart TV",
    brand: "LG",
    category: "televisions",
    condition: "new",
    summary: "2025 LG 4K smart TV with webOS 25, AI picture and sound, Magic Remote ready.",
    images: img("lg-ua85-tv"),
    colors: ["Black"],
    variants: [
      ["50-inch", 6500, undefined, 3], // jumia
      ["55-inch", 7299, undefined, 3], // jumia
      ["65-inch", 9750, undefined, 2], // jumia
    ],
    specs: { Resolution: "4K (3840 × 2160)", "Smart TV": "webOS 25", Processor: "α5 AI Gen8", Warranty: "1 year" },
    tags: ["lg", "tv", "television", "4k", "smart tv"],
  },
  {
    name: "TCL S5K QLED Smart TV",
    brand: "TCL",
    category: "televisions",
    condition: "new",
    summary: "Affordable QLED with Google TV, HDR and Dolby Audio — great for rooms and hostels.",
    images: img("tcl-s5k-tv"),
    colors: ["Black"],
    variants: [
      ["43-inch · Full HD", 3299, undefined, 4], // jumia
      ["50-inch · 4K", 4433, undefined, 3], // jumia
    ],
    specs: { Panel: "QLED", "Smart TV": "Google TV", Audio: "Dolby Audio", Warranty: "1 year" },
    tags: ["tcl", "tv", "television", "qled", "smart tv"],
  },
  {
    name: "TCL 65\" P755 4K Google TV",
    brand: "TCL",
    category: "televisions",
    condition: "new",
    summary: "65-inch 4K HDR Google TV with Dolby Vision, Dolby Atmos and a metal bezel-less design.",
    images: img("tcl-p755-tv"),
    colors: ["Black"],
    variants: [["65-inch", 8250, undefined, 2]], // jumia
    specs: { Resolution: "4K HDR", "Smart TV": "Google TV", HDR: "Dolby Vision", Audio: "Dolby Atmos" },
    tags: ["tcl", "tv", "television", "4k", "smart tv"],
  },
  {
    name: "Hisense A6 4K UHD Smart TV",
    brand: "Hisense",
    category: "televisions",
    condition: "new",
    summary: "4K Smart TV with VIDAA OS, Dolby Vision and DTS Virtual:X sound.",
    images: img("hisense-a6-tv"),
    colors: ["Black"],
    variants: [
      ["50-inch", 4500, undefined, 3], // est (in line with TCL)
      ["55-inch", 5500, undefined, 3], // est
    ],
    specs: { Resolution: "4K (3840 × 2160)", "Smart TV": "VIDAA", HDR: "Dolby Vision", Warranty: "1 year" },
    tags: ["hisense", "tv", "television", "4k", "smart tv"],
  },
  {
    name: "LG 65\" QNED86A evo 4K Smart TV",
    brand: "LG",
    category: "televisions",
    condition: "new",
    summary: "Mini LED-class QNED colour, 120Hz and α8 AI processor for movies and gaming.",
    images: img("lg-qned86-tv"),
    colors: ["Black"],
    variants: [["65-inch", 18555, undefined, 1]], // jumia
    specs: { Panel: "QNED evo", "Refresh rate": "120Hz", Processor: "α8 AI", "Smart TV": "webOS 25" },
    tags: ["lg", "tv", "television", "qned", "4k"],
  },
  {
    name: "LG 65\" OLED evo C6 4K Smart TV",
    brand: "LG",
    category: "televisions",
    condition: "new",
    summary: "Self-lit OLED pixels for perfect blacks, 144Hz gaming and Dolby Vision.",
    images: img("lg-oled-c6-tv"),
    colors: ["Black"],
    variants: [["65-inch", 38064, undefined, 1]], // jumia
    specs: { Panel: "OLED evo", "Refresh rate": "Up to 144Hz", HDR: "Dolby Vision", Gaming: "G-Sync, FreeSync" },
    tags: ["lg", "tv", "television", "oled", "4k"],
  },

  // Air conditioners
  {
    name: "Midea Unicool Inverter Split Air Conditioner",
    brand: "Midea",
    category: "air-conditioners",
    condition: "new",
    summary: "Inverter split AC with R32 gas — cools fast and uses less power.",
    images: img("midea-split-ac"),
    colors: ["White"],
    variants: [
      ["1.5HP · Inverter", 4499, undefined, 4], // jumia
      ["2HP · Inverter", 7313, undefined, 2], // jumia (R410a model)
    ],
    specs: { Type: "Wall-mount split, inverter", Refrigerant: "R32", Warranty: "1 year" },
    tags: ["midea", "ac", "air conditioner", "aircon", "split", "inverter"],
  },
  {
    name: "Hisense Split Air Conditioner",
    brand: "Hisense",
    category: "air-conditioners",
    condition: "new",
    summary: "Wall-mount split AC with turbo cooling and sleep mode, from 1.5HP to 2.5HP.",
    images: img("hisense-split-ac"),
    colors: ["White"],
    variants: [
      ["1.5HP · Cooling only", 3999, undefined, 4], // est (Jiji listings 2,850–4,000)
      ["2HP · Cooling only", 5999, undefined, 3], // jiji
      ["2.5HP · Cooling only", 7999, undefined, 2], // jiji
    ],
    specs: { Type: "Wall-mount split", Mode: "Cooling only", Features: "Turbo, sleep mode", Warranty: "1 year" },
    tags: ["hisense", "ac", "air conditioner", "aircon", "split"],
  },
  {
    name: "TCL 1.5HP Inverter Split Air Conditioner",
    brand: "TCL",
    category: "air-conditioners",
    condition: "new",
    summary: "Inverter split AC with turbo cooling, self-clean and a quiet indoor unit.",
    images: img("tcl-split-ac"),
    colors: ["White"],
    variants: [["1.5HP · Inverter", 4800, undefined, 3]], // est
    specs: { Capacity: "1.5HP", Type: "Wall-mount split, inverter", Features: "Self-clean, turbo", Warranty: "1 year" },
    tags: ["tcl", "ac", "air conditioner", "aircon", "split", "inverter"],
  },

  // Sounds
  {
    name: "JBL Flip 6",
    brand: "JBL",
    category: "audio",
    condition: "new",
    summary: "Portable Bluetooth speaker with bold JBL Pro Sound, IP67 and 12-hour battery.",
    images: img("jbl-flip-6"),
    colors: ["Black"],
    variants: [["Bluetooth speaker", 1900, undefined, 6]], // est
    specs: { Battery: "Up to 12 hrs", "Water resistance": "IP67", Extra: "PartyBoost" },
    tags: ["jbl", "speaker", "bluetooth"],
  },
  {
    name: "JBL Charge 5",
    brand: "JBL",
    category: "audio",
    condition: "new",
    summary: "Powerful portable speaker that also charges your phone — IP67 and 20-hour battery.",
    images: img("jbl-charge-5"),
    colors: ["Black"],
    variants: [["Bluetooth speaker", 2600, undefined, 5]], // est
    specs: { Battery: "Up to 20 hrs", "Water resistance": "IP67", Powerbank: "USB-A out" },
    tags: ["jbl", "speaker", "bluetooth"],
  },
  {
    name: "JBL Boombox 3",
    brand: "JBL",
    category: "audio",
    condition: "new",
    summary: "Massive JBL sound and deep bass for outdoor parties — IP67 and 24-hour battery.",
    images: img("jbl-boombox-3"),
    colors: ["Black"],
    variants: [["Bluetooth speaker", 6500, undefined, 3]], // est
    specs: { Battery: "Up to 24 hrs", "Water resistance": "IP67", Powerbank: "USB-C out" },
    tags: ["jbl", "speaker", "bluetooth", "party"],
  },
  {
    name: "JBL PartyBox Encore",
    brand: "JBL",
    category: "audio",
    condition: "new",
    summary: "Party speaker with light show and two wireless karaoke mics in the box.",
    images: img("jbl-partybox-encore"),
    colors: ["Black"],
    variants: [["With 2 wireless mics", 5500, undefined, 3]], // est
    specs: { Power: "100W", Battery: "Up to 10 hrs", Microphones: "2 × wireless", Lights: "Dynamic light show" },
    tags: ["jbl", "speaker", "party", "karaoke"],
  },
  {
    name: "Beats Pill",
    brand: "Beats",
    category: "audio",
    condition: "new",
    summary: "The iconic Beats Pill, rebuilt — louder sound, IP67, USB-C audio and 24-hour battery.",
    images: img("beats-pill"),
    colors: ["Matte Black"],
    variants: [["Bluetooth speaker", 2400, undefined, 4]], // est
    specs: { Battery: "Up to 24 hrs", "Water resistance": "IP67", Connectivity: "Bluetooth, USB-C audio" },
    tags: ["beats", "speaker", "bluetooth"],
  },
  {
    name: "Beats Studio Pro",
    brand: "Beats",
    category: "audio",
    condition: "new",
    summary: "Over-ear headphones with ANC, personalised spatial audio and USB-C lossless audio.",
    images: img("beats-studio-pro"),
    colors: ["Black", "Navy", "Sandstone", "Deep Brown"],
    variants: [["Wireless ANC", 4500, undefined, 3]], // est
    specs: { "Noise cancelling": "ANC + Transparency", Battery: "Up to 40 hrs", Audio: "Spatial, USB-C lossless" },
    tags: ["beats", "headphones"],
  },

  // Smartwatches
  {
    name: "Apple Watch SE 3",
    brand: "Apple",
    category: "wearables",
    condition: "new",
    summary: "The essential Apple Watch — always-on display, sleep score and crash detection.",
    images: img("apple-watch-se-3"),
    colors: ["Midnight", "Starlight"],
    variants: [
      ["40mm · GPS", 3700, undefined, 4], // est
      ["44mm · GPS", 4100, undefined, 3], // est
    ],
    specs: { Chip: "S10", Display: "Always-on Retina", Health: "Sleep score, crash detection" },
    tags: ["apple watch", "smartwatch"],
  },
  {
    name: "Samsung Galaxy Watch8",
    brand: "Samsung",
    category: "wearables",
    condition: "new",
    summary: "Slim cushion design with AMOLED display, antioxidant index and Gemini on your wrist.",
    images: img("galaxy-watch8"),
    colors: ["Graphite", "Silver"],
    variants: [
      ["40mm · Bluetooth", 3888, undefined, 4], // jumia
      ["44mm · Bluetooth", 4300, undefined, 3], // est
    ],
    specs: { Display: "Super AMOLED", OS: "Wear OS 6", Health: "BioActive sensor" },
    tags: ["samsung", "galaxy watch", "smartwatch"],
  },
  {
    name: "Samsung Galaxy Watch Ultra",
    brand: "Samsung",
    category: "wearables",
    condition: "new",
    summary: "47mm titanium adventure watch with LTE, 10ATM water resistance and up to 100-hour battery.",
    images: img("galaxy-watch-ultra"),
    colors: ["Titanium Gray", "Titanium Silver", "Titanium White"], // photo: Titanium Gray with orange band
    variants: [["47mm · LTE", 6800, undefined, 2]], // jumia
    specs: { Case: "47mm titanium", Connectivity: "LTE", "Water resistance": "10ATM, IP68" },
    tags: ["samsung", "galaxy watch", "smartwatch"],
  },

  // Accessories
  {
    name: "Apple AirTag",
    brand: "Apple",
    category: "accessories",
    condition: "new",
    summary: "Keep track of keys, bags and luggage in the Find My app.",
    images: img("apple-airtag"),
    colors: ["White"],
    variants: [
      ["1 pack", 550, undefined, 10], // est
      ["4 pack", 1900, undefined, 4], // est
    ],
    specs: { Tracking: "Find My, Precision Finding", Battery: "CR2032, about 1 year" },
    tags: ["airtag", "iphone"],
  },
  {
    name: "Apple USB-C Woven Charge Cable",
    brand: "Apple",
    category: "accessories",
    condition: "new",
    summary: "Genuine Apple braided USB-C cable for iPhone 15 and later, iPad and Mac.",
    images: img("apple-usbc-cable"),
    colors: ["White"],
    variants: [["1m · 60W", 300, undefined, 25]], // est
    specs: { Connector: "USB-C to USB-C", Build: "Woven" },
    tags: ["cable", "iphone", "usb-c"],
  },
  {
    name: "Apple Magic Keyboard for iPad",
    brand: "Apple",
    category: "accessories",
    condition: "new",
    summary: "Floating-design keyboard with trackpad for iPad Pro and iPad Air — turns your iPad into a laptop.",
    images: img("apple-magic-keyboard-ipad"),
    colors: ["Black"],
    variants: [
      ['11"', 4200, undefined, 3], // est
      ['13"', 4900, undefined, 2], // est
    ],
    specs: { Compatibility: "iPad Pro and iPad Air (check your model with us)", Trackpad: "Built-in", Connection: "Smart Connector, USB-C pass-through" },
    tags: ["ipad", "keyboard", "students"],
  },
  {
    name: "21D Full Glue Tempered Glass Screen Protector",
    brand: "Generic",
    category: "accessories",
    condition: "new",
    summary: "Edge-to-edge 21D tempered glass with full glue coverage — fitted for your phone model in store.",
    images: img("tempered-glass-21d"),
    variants: [["iPhone or Samsung (any model)", 50, undefined, 100]], // est
    specs: { Hardness: "11H", Coverage: "Full glue, edge to edge", Fitting: "Free fitting at our shops" },
    tags: ["screen protector", "glass", "iphone", "samsung"],
  },
  {
    name: "Silicone Phone Case",
    brand: "Generic",
    category: "accessories",
    condition: "new",
    summary: "Soft-touch silicone case with camera protection in 14 colours — for iPhone and Samsung models.",
    images: img("silicone-phone-case"),
    colors: ["Yellow", "Sand", "Peach", "Lilac", "Mint", "Red", "Pink", "Teal", "White", "Black", "Navy", "Wine", "Forest Green", "Purple"],
    variants: [["iPhone or Samsung (any model)", 80, undefined, 100]], // est
    specs: { Material: "Liquid silicone, microfibre lining", Protection: "Raised camera and screen edges" },
    tags: ["case", "cover", "iphone", "samsung"],
  },

  // Tablets
  {
    name: "Samsung Galaxy Tab A11",
    brand: "Samsung",
    category: "tablets",
    condition: "new",
    summary: "Compact 8.7-inch tablet for reading, video calls and kids — great value.",
    images: img("galaxy-tab-a11"),
    colors: ["Gray", "Silver"],
    variants: [["4GB / 64GB · Wi-Fi only", 1850, undefined, 6]], // jumia
    specs: { Display: '8.7"', Memory: "4GB RAM", Storage: "64GB, microSD" },
    tags: ["samsung", "tablet", "students"],
  },
  {
    name: "Samsung Galaxy Tab A9+",
    brand: "Samsung",
    category: "tablets",
    condition: "new",
    summary: "11-inch 90Hz display with quad speakers — lectures, Netflix and note-taking.",
    images: img("galaxy-tab-a9-plus"),
    colors: ["Graphite", "Silver"],
    variants: [["8GB / 128GB · Wi-Fi only", 2900, undefined, 5]], // est
    specs: { Display: '11" 90Hz', Audio: "Quad speakers, Dolby Atmos", Storage: "128GB, microSD" },
    tags: ["samsung", "tablet", "students"],
  },
  {
    name: "Samsung Galaxy Tab S10 FE+",
    brand: "Samsung",
    category: "tablets",
    condition: "new",
    summary: "Big 13.1-inch screen with S Pen in the box, IP68 and Galaxy AI.",
    images: img("galaxy-tab-s10-fe-plus"),
    colors: ["Gray", "Silver", "Blue"],
    variants: [["12GB / 256GB · Wi-Fi only", 9999, undefined, 3]], // jumia
    specs: { Display: '13.1" 90Hz', "S Pen": "Included", "Water resistance": "IP68" },
    tags: ["samsung", "tablet"],
  },
  {
    name: "Samsung Galaxy Tab S10+",
    brand: "Samsung",
    category: "tablets",
    condition: "new",
    summary: "12.4-inch Dynamic AMOLED 2X, S Pen included and 5G for work anywhere.",
    images: img("galaxy-tab-s10-plus"),
    colors: ["Moonstone Gray", "Platinum Silver"],
    variants: [["12GB / 256GB · 5G", 19900, undefined, 2]], // jumia
    specs: { Display: '12.4" Dynamic AMOLED 2X, 120Hz', "S Pen": "Included", Connectivity: "5G" },
    tags: ["samsung", "tablet", "5g"],
  },

  // Laptops
  {
    name: "MacBook Air 13\" M5",
    brand: "Apple",
    category: "laptops",
    condition: "new",
    summary: "The newest MacBook Air with M5 — fanless, all-day battery and Apple Intelligence.",
    images: img("macbook-air-13-m5"),
    colors: ["Midnight", "Sky Blue", "Starlight", "Silver"],
    variants: [["M5 · 16GB / 512GB", 19999, undefined, 3]], // jumia
    specs: { Chip: "Apple M5", Display: '13.6" Liquid Retina', Battery: "Up to 18 hrs" },
    tags: ["macbook", "mac", "laptop"],
  },
  {
    name: "MacBook Neo 13\"",
    brand: "Apple",
    category: "laptops",
    condition: "new",
    summary: "Apple's most affordable MacBook, powered by A18 Pro — ideal for students.",
    images: img("macbook-neo-13"),
    colors: ["Silver", "Blush", "Citrus", "Indigo"],
    variants: [["A18 Pro · 8GB / 256GB", 10999, undefined, 4]], // jumia
    specs: { Chip: "A18 Pro", Display: '13" Liquid Retina', Memory: "8GB" },
    tags: ["macbook", "mac", "laptop", "students"],
  },
  {
    name: "HP Pavilion 14",
    brand: "HP",
    category: "laptops",
    condition: "new",
    summary: "Slim 14-inch everyday laptop with 12th-gen Core i5 and fast SSD.",
    images: img("hp-pavilion-14"),
    colors: ["Silver"],
    variants: [["Core i5-1235G7 · 8GB / 512GB", 9499, undefined, 3]], // jumia
    specs: { CPU: "Intel Core i5-1235G7", Display: '14" Full HD', Storage: "512GB SSD" },
    tags: ["hp", "laptop", "students"],
  },
  {
    name: "HP 15s",
    brand: "HP",
    category: "laptops",
    condition: "new",
    summary: "15.6-inch Full HD laptop with Core i5 — a solid all-rounder for school and work.",
    images: img("hp-15s"),
    colors: ["Silver"],
    variants: [["Core i5-1235U · 8GB / 512GB", 8993, undefined, 4]], // jumia
    specs: { CPU: "Intel Core i5 (12th gen)", Display: '15.6" Full HD', Storage: "512GB SSD" },
    tags: ["hp", "laptop", "students"],
  },
  {
    name: "HP OmniBook 5 AI",
    brand: "HP",
    category: "laptops",
    condition: "new",
    summary: "Copilot+ ready laptop with Core Ultra 7, 16GB RAM and 1TB SSD.",
    images: img("hp-omnibook-5"),
    colors: ["Atmospheric Blue"],
    variants: [["Core Ultra 7 255U · 16GB / 1TB", 13700, undefined, 2]], // jumia
    specs: { CPU: "Intel Core Ultra 7 255U", Memory: "16GB", Storage: "1TB SSD" },
    tags: ["hp", "laptop", "ai"],
  },
  {
    name: "HP EliteBook 840 G6",
    brand: "HP",
    category: "laptops",
    condition: "uk-used",
    summary: "UK used business laptop — tough aluminium build, Core i5 and SSD at a low price.",
    description: "Clean UK used HP EliteBook 840 G6. Keyboard, screen, battery, ports and Wi-Fi all tested before sale. Charger included.",
    images: img("hp-elitebook-840"),
    colors: ["Silver"],
    variants: [["Core i5 (8th gen) · 8GB / 256GB", 4199, undefined, 5]], // jumia
    specs: { CPU: "Intel Core i5 (8th gen)", Display: '14" Full HD', Storage: "256GB SSD" },
    tags: ["hp", "laptop", "uk used", "students"],
  },
  {
    name: "Lenovo IdeaPad Slim 3i",
    brand: "Lenovo",
    category: "laptops",
    condition: "new",
    summary: "Light, affordable 15.6-inch laptop for assignments, browsing and streaming.",
    images: img("lenovo-ideapad-slim-3"),
    colors: ["Arctic Grey"],
    variants: [["Core i3-N305 · 8GB / 256GB", 6900, undefined, 4]], // jumia
    specs: { CPU: "Intel Core i3-N305", Display: '15.6" Full HD', Storage: "256GB SSD" },
    tags: ["lenovo", "laptop", "students"],
  },
  {
    name: "Lenovo ThinkPad E14 Gen 7",
    brand: "Lenovo",
    category: "laptops",
    condition: "new",
    summary: "Business ThinkPad with Core Ultra 7, 16GB RAM and the legendary keyboard.",
    images: img("lenovo-thinkpad-e14"),
    colors: ["Black"],
    variants: [["Core Ultra 7 255U · 16GB / 512GB", 18525, undefined, 2]], // jumia
    specs: { CPU: "Intel Core Ultra 7 255U", Display: '14" WUXGA', Storage: "512GB SSD" },
    tags: ["lenovo", "thinkpad", "laptop"],
  },
  {
    name: "Lenovo ThinkPad L14 Gen 1",
    brand: "Lenovo",
    category: "laptops",
    condition: "uk-used",
    summary: "UK used ThinkPad with Core i5 and SSD — reliable and budget-friendly.",
    description: "Clean UK used Lenovo ThinkPad L14. Keyboard, screen, battery, ports and Wi-Fi all tested before sale. Charger included.",
    images: img("lenovo-thinkpad-l14"),
    colors: ["Black"],
    variants: [["Core i5 (10th gen) · 8GB / 256GB", 4450, undefined, 4]], // jumia
    specs: { CPU: "Intel Core i5 (10th gen)", Display: '14" Full HD', Storage: "256GB SSD" },
    tags: ["lenovo", "thinkpad", "laptop", "uk used", "students"],
  },
  {
    name: "Dell Latitude 7290",
    brand: "Dell",
    category: "laptops",
    condition: "uk-used",
    summary: "UK used 12.5-inch Dell business laptop — small, light and cheap to own.",
    description: "Clean UK used Dell Latitude 7290. Keyboard, screen, battery, ports and Wi-Fi all tested before sale. Charger included.",
    images: img("dell-latitude-7290"),
    colors: ["Black"],
    variants: [["Core i5 (8th gen) · 8GB / 256GB", 3650, undefined, 5]], // jumia
    specs: { CPU: "Intel Core i5 (8th gen)", Display: '12.5"', Storage: "256GB SSD" },
    tags: ["dell", "laptop", "uk used", "students"],
  },
];
