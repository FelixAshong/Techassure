import { quote } from "@/lib/pricing";
import { slugify } from "@/server/db/ids";
import type {
  Coupon,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  SwapRequest,
  User,
} from "@/lib/types";
import { hashPassword } from "@/server/auth/password";
import { DEFAULT_SETTINGS } from "@/lib/store-info";
import type { Database } from "../store";
import { CATALOG, type CatalogEntry } from "./catalog";

/** Deterministic PRNG so the demo data is identical on every reseed. */
function rng(seed = 20260504) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const DAY = 86_400_000;

export function toProduct(e: CatalogEntry, i: number, now: number): Product {
  const slug = slugify(e.name);
  const created = new Date(now - (e.ageDays ?? 30 + i * 3) * DAY).toISOString();
  return {
    id: `p_${slug}`,
    slug,
    name: e.name,
    brand: e.brand,
    category: e.category,
    condition: e.condition,
    status: "active",
    summary: e.summary,
    description: e.description ?? e.summary,
    images: e.images,
    ...(e.cardImage && { cardImage: e.cardImage }),
    colors: e.colors ?? [],
    variants: e.variants.map(([label, price, compareAtPrice, stock], vi) => ({
      id: `${slug}--${slugify(label)}`,
      label,
      price,
      compareAtPrice,
      stock,
      sku: `TA-${slug.slice(0, 18).toUpperCase()}-${vi + 1}`,
    })),
    specs: e.specs ?? {},
    tags: e.tags ?? [],
    featured: e.featured ?? false,
    rating: e.rating ?? 0,
    reviewCount: e.reviews ?? 0,
    warrantyMonths: e.warrantyMonths ?? 12, // every device and accessory: 1 year
    createdAt: created,
    updatedAt: created,
  };
}

const FIRST = ["Kwame", "Ama", "Kofi", "Akosua", "Yaw", "Esi", "Kojo", "Abena", "Nana", "Efua", "Kwabena", "Adwoa", "Selorm", "Dela", "Fiifi", "Naa"];
const LAST = ["Mensah", "Owusu", "Asante", "Boateng", "Addo", "Ofori", "Tetteh", "Quaye", "Agyeman", "Darko", "Ansah", "Amoah"];
const AREAS: [string, string][] = [
  ["Greater Accra", "Madina"],
  ["Greater Accra", "East Legon"],
  ["Greater Accra", "Accra"],
  ["Greater Accra", "Adenta"],
  ["Greater Accra", "Tema"],
  ["Ashanti", "Kumasi"],
];
const PAY: PaymentMethod[] = ["momo", "momo", "momo", "card", "cod", "bank"];

function demoOrders(products: Product[], now: number): Order[] {
  const rand = rng();
  const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
  const orders: Order[] = [];

  for (let n = 0; n < 46; n++) {
    const ageDays = Math.floor(Math.pow(rand(), 1.4) * 30);
    const createdAt = new Date(now - ageDays * DAY - Math.floor(rand() * 9) * 3_600_000);
    const lineCount = rand() < 0.75 ? 1 : 2;
    const lines = Array.from({ length: lineCount }, () => {
      const p = pick(products);
      const v = pick(p.variants);
      return {
        productId: p.id,
        variantId: v.id,
        name: p.name,
        variantLabel: v.label,
        color: p.colors[0],
        image: p.images[0],
        unitPrice: v.price,
        quantity: p.category === "accessories" && rand() < 0.3 ? 2 : 1,
      };
    });
    const pickup = rand() < 0.45;
    const [region, city] = pick(AREAS);
    const totals = quote(lines, { method: pickup ? "pickup" : "delivery", region });
    const method = pick(PAY);

    const happyPath: OrderStatus[] = ["pending", "confirmed", "processing", pickup ? "ready" : "out_for_delivery", "delivered"];
    const status: OrderStatus =
      ageDays > 4 ? (rand() < 0.08 ? "cancelled" : "delivered") : pick(happyPath);
    const flow: OrderStatus[] =
      status === "cancelled" ? ["pending", "cancelled"] : happyPath.slice(0, happyPath.indexOf(status) + 1);

    const name = `${pick(FIRST)} ${pick(LAST)}`;
    const paid = status === "delivered" || (method !== "cod" && method !== "bank" && status !== "cancelled");
    orders.push({
      id: `o_seed_${n}`,
      number: `TA-${100100 + n}`,
      customer: {
        name,
        phone: `0${pick(["24", "54", "55", "20", "50", "26"])}${String(Math.floor(rand() * 1e7)).padStart(7, "0")}`,
        email: rand() < 0.6 ? `${name.split(" ")[0].toLowerCase()}${n}@example.com` : undefined,
      },
      lines,
      ...totals,
      delivery: pickup ? { method: "pickup" } : { method: "delivery", region, city, address: `${city}, near the main junction` },
      channel: "online",
      payment: { method, status: paid ? "paid" : status === "cancelled" ? "failed" : "pending", reference: paid ? `MOCK-SEED${n}` : undefined },
      status,
      timeline: flow.map((s, i) => ({ status: s, at: new Date(createdAt.getTime() + i * 5 * 3_600_000).toISOString() })),
      createdAt: createdAt.toISOString(),
      updatedAt: createdAt.toISOString(),
    });
  }
  return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function demoSwaps(now: number): SwapRequest[] {
  const mk = (
    i: number,
    type: SwapRequest["type"],
    name: string,
    model: string,
    storage: string,
    grade: SwapRequest["device"]["grade"],
    est: [number, number],
    status: SwapRequest["status"],
    quote?: number,
  ): SwapRequest => {
    const at = new Date(now - i * 1.7 * DAY).toISOString();
    return {
      id: `s_seed_${i}`,
      number: `SW-${20010 + i}`,
      type,
      customer: { name, phone: `05${String(41234567 + i * 7919).slice(0, 8)}` },
      device: { model, storage, grade, batteryHealth: 84 - i, issues: [] },
      estimate: { min: est[0], max: est[1] },
      quote,
      status,
      createdAt: at,
      updatedAt: at,
    };
  };
  return [
    mk(0, "swap", "Kojo Asante", "iPhone 15 Pro Max", "256GB", "good", [8150, 9100], "submitted"),
    mk(1, "sell", "Efua Mensah", "iPhone 13", "128GB", "fair", [2400, 2650], "reviewing"),
    mk(2, "swap", "Yaw Boateng", "Samsung Galaxy S23 Ultra", "256GB", "mint", [6050, 6750], "quoted", 6400),
    mk(3, "swap", "Abena Ofori", "iPhone 14 Pro", "128GB", "good", [5300, 5900], "accepted", 5600),
    mk(4, "sell", "Fiifi Darko", "MacBook Air M2", "256GB", "good", [5600, 6250], "completed", 6000),
  ];
}

const COUPONS: Coupon[] = [
  { code: "UPSA10", description: "10% off for UPSA students (min GH₵500)", type: "percent", value: 10, minSubtotal: 500, active: true, usageCount: 14, usageLimit: 500 },
  { code: "WELCOME100", description: "GH₵100 off your first order over GH₵1,000", type: "fixed", value: 100, minSubtotal: 1000, active: true, usageCount: 31 },
  { code: "WORKERSDAY30", description: "Workers' Day flash sale (expired)", type: "percent", value: 30, minSubtotal: 0, active: true, expiresAt: "2026-05-02T00:00:00.000Z", usageCount: 88 },
];

export async function buildSeed(): Promise<Database> {
  const now = Date.now();
  const products = CATALOG.map((e, i) => toProduct(e, i, now));
  const orders = demoOrders(products, now);

  const user = async (id: string, name: string, email: string, role: User["role"], envKey: string, fallback: string): Promise<User> => ({
    id,
    name,
    email,
    role,
    phone: role === "customer" ? "0241234567" : undefined,
    passwordHash: await hashPassword(process.env[envKey] || fallback),
    createdAt: new Date(now - 60 * DAY).toISOString(),
  });

  const users = await Promise.all([
    user("u_admin", "Store Admin", "admin@techassure.local", "admin", "SEED_ADMIN_PASSWORD", "Admin-2026!"),
    user("u_staff", "Shop Staff", "staff@techassure.local", "staff", "SEED_STAFF_PASSWORD", "Staff-2026!"),
    user("u_ama", "Ama Owusu", "ama@example.com", "customer", "SEED_CUSTOMER_PASSWORD", "Customer-2026!"),
  ]);
  // Give the demo customer some history.
  orders.slice(0, 3).forEach((o) => {
    o.userId = "u_ama";
    o.customer = { name: "Ama Owusu", phone: "0241234567", email: "ama@example.com" };
  });

  return {
    version: 5,
    products,
    orders,
    users,
    swaps: demoSwaps(now),
    coupons: COUPONS,
    subscribers: ["kofi@example.com", "esi@example.com", "nana@example.com"].map((email, i) => ({
      email,
      createdAt: new Date(now - i * 4 * DAY).toISOString(),
    })),
    audit: [],
    reviews: [],
    messages: [],
    outbox: [],
    resetTokens: [],
    settings: structuredClone(DEFAULT_SETTINGS),
    counters: { order: 100100 + orders.length, swap: 20015 },
  };
}
