/**
 * Domain types shared by the server (source of truth) and the client (DTOs).
 * Money is always in Ghana cedis (GH₵) as a number with at most 2 decimals;
 * arithmetic goes through `lib/money.ts` to avoid float drift.
 */

/** `option` names what a product's variants differ by (shown above the variant chips). */
export const CATEGORIES = [
  { slug: "phones", name: "Smartphones", short: "Phones", option: "Storage" },
  { slug: "laptops", name: "Laptops & Computers", short: "Laptops", option: "Configuration" },
  { slug: "tablets", name: "iPads & Tablets", short: "Tablets", option: "Storage" },
  { slug: "audio", name: "Sounds", short: "Sounds", option: "Option" },
  { slug: "wearables", name: "Smartwatches", short: "Watches", option: "Size" },
  { slug: "accessories", name: "Accessories", short: "Accessories", option: "Option" },
  { slug: "gaming", name: "Gaming", short: "Gaming", option: "Edition" },
  { slug: "televisions", name: "Televisions", short: "TVs", option: "Screen size" },
  { slug: "air-conditioners", name: "Air Conditioners", short: "ACs", option: "Capacity" },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const CONDITIONS = {
  new: "Brand New",
  "uk-used": "UK Used",
  "open-box": "Open Box",
  refurbished: "Refurbished",
} as const;

export type Condition = keyof typeof CONDITIONS;

export type ProductVariant = {
  id: string;
  /** e.g. "256GB" or "16GB / 512GB" */
  label: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  sku: string;
};

export type ProductStatus = "active" | "draft" | "archived";

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: CategorySlug;
  condition: Condition;
  status: ProductStatus;
  summary: string;
  description: string;
  images: string[];
  /** Photo for product cards only (lists, grids); everywhere else uses `leadImage()`. */
  cardImage?: string;
  colors: string[];
  variants: ProductVariant[];
  /**
   * Slugs for the "Frequently bought together" box on the product page, in order. Leave empty to
   * let the store pick in-stock accessories that share tags with this product.
   */
  bundleSlugs?: string[];
  specs: Record<string, string>;
  tags: string[];
  featured: boolean;
  rating: number;
  reviewCount: number;
  warrantyMonths: number;
  createdAt: string;
  updatedAt: string;
};

export type BadgeType = "hot" | "sale" | "soldout" | "best" | "new";

/** Lightweight shape used by cards, lists, quick view and client stores. */
export type ProductCardDTO = {
  id: string;
  slug: string;
  title: string;
  brand: string;
  category: CategorySlug;
  condition: Condition;
  image: string;
  price: number;
  originalPrice?: number;
  badge?: BadgeType;
  badgeLabel?: string;
  rating?: number;
  reviews?: number;
  description?: string;
  inStock: boolean;
  defaultVariantId: string;
  defaultVariantLabel: string;
  defaultColor?: string;
  /** Shown as a "1 yr warranty" badge, like the shop's flyers. */
  warrantyMonths?: number;
};

export type Role = "customer" | "staff" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  passwordHash: string;
  createdAt: string;
  lastLoginAt?: string;
  /** Disabled users cannot sign in and existing sessions stop working. */
  disabled?: boolean;
};

export type PublicUser = Omit<User, "passwordHash">;

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "ready",
  "out_for_delivery",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Order placed",
  confirmed: "Confirmed",
  processing: "Processing",
  ready: "Ready for pickup",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export type PaymentMethod = "momo" | "card" | "cod" | "bank";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type DeliveryMethod = "pickup" | "delivery";

export type OrderLine = {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  color?: string;
  image: string;
  unitPrice: number;
  quantity: number;
};

export type OrderEvent = { status: OrderStatus; at: string; note?: string; by?: string };

export type Order = {
  id: string;
  number: string;
  userId?: string;
  customer: { name: string; phone: string; email?: string };
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  couponCode?: string;
  delivery: {
    method: DeliveryMethod;
    /** Pickup branch city, e.g. "Kumasi". Missing on older orders, which were all Accra. */
    branch?: string;
    region?: string;
    city?: string;
    address?: string;
    /** Extra directions for our rider, all optional. */
    houseInfo?: string;
    altPhone?: string;
    riderNote?: string;
    /** What the customer pays our rider, set by staff when the order goes out. Not part of `total`. */
    riderFee?: number;
  };
  payment: { method: PaymentMethod; status: PaymentStatus; reference?: string; momoNetwork?: string };
  status: OrderStatus;
  timeline: OrderEvent[];
  notes?: string;
  /** Where the sale happened. Walk-in sales are recorded by staff in the admin. */
  channel?: "online" | "in_store";
  createdAt: string;
  updatedAt: string;
};

export const SWAP_STATUSES = [
  "submitted",
  "reviewing",
  "quoted",
  "accepted",
  "rejected",
  "completed",
] as const;
export type SwapStatus = (typeof SWAP_STATUSES)[number];

export type DeviceGrade = "mint" | "good" | "fair" | "broken";

export type SwapRequest = {
  id: string;
  number: string;
  userId?: string;
  type: "swap" | "sell";
  customer: { name: string; phone: string; email?: string };
  device: {
    model: string;
    storage: string;
    grade: DeviceGrade;
    batteryHealth?: number;
    issues: string[];
    /** Answers to the device questions, e.g. { sim: "eSIM only", network: "Locked" }. */
    options?: Record<string, string>;
    notes?: string;
  };
  targetProductId?: string;
  estimate: { min: number; max: number };
  quote?: number;
  status: SwapStatus;
  staffNotes?: string;
  createdAt: string;
  updatedAt: string;
};

export type Coupon = {
  code: string;
  description: string;
  type: "percent" | "fixed";
  value: number;
  minSubtotal: number;
  active: boolean;
  expiresAt?: string;
  usageCount: number;
  usageLimit?: number;
};

export type AuditEntry = {
  id: string;
  at: string;
  actor: string;
  action: string;
  entity: string;
  entityId: string;
  detail?: string;
};

export type Subscriber = { email: string; createdAt: string };

export type Review = {
  id: string;
  productId: string;
  userId: string;
  name: string;
  rating: number;
  title: string;
  body: string;
  /** True when the reviewer has a delivered order containing this product. */
  verified: boolean;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
};

export type ContactMessage = {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  topic: string;
  message: string;
  status: "new" | "handled";
  createdAt: string;
};

/** Mock notification log — the real SMS/WhatsApp/email provider plugs in at services/notify.ts. */
export type OutboxMessage = {
  id: string;
  channel: "sms" | "whatsapp" | "email";
  to: string;
  subject?: string;
  body: string;
  template: string;
  createdAt: string;
};

export type DeliveryConfig = {
  pickupFee: number;
  freeThreshold: number;
  /** Fee per region; `default` applies to any region not listed. */
  fees: Record<string, number>;
};

export type StoreSettings = {
  delivery: DeliveryConfig;
  /** Promo card shown on the home page (stored as "announcement" for compatibility). */
  announcement: { enabled: boolean; title: string; highlight: string; text: string; ctaLabel: string; href: string };
};

export type PasswordResetToken = { tokenHash: string; userId: string; expiresAt: string };
