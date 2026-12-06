/**
 * Validation schemas for every input that crosses a trust boundary
 * (API routes, server actions). Client forms reuse them for instant feedback.
 */
import { z } from "zod";
import { DEVICE_QUESTIONS } from "./trade-in";
import { BRANCH_CITIES } from "./store-info";
import { CATEGORIES, CONDITIONS, ORDER_STATUSES, SWAP_STATUSES } from "./types";

const normalisePhone = (v: string) => v.replace(/[\s()-]/g, "");

export const ghanaPhone = z
  .string()
  .trim()
  .transform(normalisePhone)
  .refine((v) => /^(?:\+233|0)\d{9}$/.test(v), "Enter a valid Ghana phone number, e.g. 024 123 4567");

export const email = z.string().trim().toLowerCase().email("Enter a valid email address");
const optionalEmail = z
  .union([email, z.literal("")])
  .optional()
  .transform((v) => (v ? v : undefined));

export const customerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  phone: ghanaPhone,
  email: optionalEmail,
});

export const cartLineInput = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  color: z.string().max(40).optional(),
  quantity: z.number().int().min(1).max(10),
});

export const checkoutSchema = z
  .object({
    customer: customerSchema,
    lines: z.array(cartLineInput).min(1, "Your cart is empty").max(30),
    delivery: z.object({
      method: z.enum(["pickup", "delivery"]),
      branch: z.enum(BRANCH_CITIES).optional(),
      region: z.string().max(40).optional(),
      city: z.string().max(60).optional(),
      address: z.string().trim().max(240).optional(),
      houseInfo: z.string().trim().max(120).optional(),
      altPhone: z.union([z.literal("").transform(() => undefined), ghanaPhone]).optional(),
      riderNote: z.string().trim().max(300).optional(),
    }),
    payment: z.object({
      // Online orders are paid by mobile money or on pickup/delivery; card and bank are in-store only.
      method: z.enum(["momo", "cod"]),
      momoNetwork: z.string().max(30).optional(),
    }),
    couponCode: z.string().trim().toUpperCase().max(30).optional(),
    notes: z.string().trim().max(500).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.delivery.method === "delivery") {
      if (!v.delivery.region) ctx.addIssue({ code: "custom", path: ["delivery", "region"], message: "Choose a region" });
      if (!v.delivery.address || v.delivery.address.length < 5)
        ctx.addIssue({ code: "custom", path: ["delivery", "address"], message: "Enter a delivery address or landmark" });
    }
    if (v.payment.method === "momo" && !v.payment.momoNetwork)
      ctx.addIssue({ code: "custom", path: ["payment", "momoNetwork"], message: "Choose your MoMo network" });
  });
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const trackSchema = z.object({
  number: z.string().trim().toUpperCase().min(6).max(30),
  phone: ghanaPhone,
});

// Only the known device questions and their answers (see DEVICE_QUESTIONS).
const answersOf = (key: string) =>
  Object.values(DEVICE_QUESTIONS)
    .flat()
    .filter((q) => q.key === key)
    .flatMap((q) => q.answers.map((a) => a.value)) as [string, ...string[]];
const deviceOptionsSchema = z
  .object({
    sim: z.enum(answersOf("sim")).optional(),
    network: z.enum(answersOf("network")).optional(),
    connectivity: z.enum(answersOf("connectivity")).optional(),
  })
  .strict();

export const swapSchema = z.object({
  type: z.enum(["swap", "sell"]),
  customer: customerSchema,
  device: z.object({
    model: z.string().trim().min(2).max(80),
    storage: z.string().trim().min(2).max(20),
    grade: z.enum(["mint", "good", "fair", "broken"]),
    batteryHealth: z.number().int().min(50).max(100).optional(),
    issues: z.array(z.string().max(40)).max(10).default([]),
    /** Answers to the device questions (SIM, network lock, connectivity), keyed by question. */
    options: deviceOptionsSchema.optional(),
    notes: z.string().trim().max(500).optional(),
  }),
  targetProductId: z.string().optional(),
});
export type SwapInput = z.infer<typeof swapSchema>;

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password").max(200),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  phone: ghanaPhone.optional(),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(200)
    .regex(/[A-Za-z]/, "Include a letter")
    .regex(/\d/, "Include a number"),
});

export const newsletterSchema = z.object({ email });

export const couponCodeSchema = z.object({
  code: z.string().trim().toUpperCase().min(2).max(30),
  subtotal: z.number().nonnegative(),
});

const money = z.coerce.number().nonnegative().max(1_000_000);

export const variantInput = z.object({
  id: z.string().optional(),
  // Options are separated by " · " ("256GB · eSIM · Unlocked"); "|" is accepted as easier to type.
  label: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .transform((s) => s.split(/\s*[|·]\s*/).filter(Boolean).join(" · ")),
  price: money,
  compareAtPrice: money.optional(),
  stock: z.coerce.number().int().min(0).max(100_000),
  sku: z.string().trim().max(40).optional(),
});

export const productInput = z.object({
  name: z.string().trim().min(2).max(120),
  brand: z.string().trim().min(1).max(40),
  category: z.enum(CATEGORIES.map((c) => c.slug) as [string, ...string[]]),
  condition: z.enum(Object.keys(CONDITIONS) as [string, ...string[]]),
  status: z.enum(["active", "draft", "archived"]),
  summary: z.string().trim().max(200).default(""),
  description: z.string().trim().max(4000).default(""),
  // Local paths only until remote image hosting is integrated (next/image allow-list).
  images: z
    .array(z.string().trim().regex(/^\/[\w\-./]+$/, "Use an image path like /images/products/x.png"))
    .min(1, "Add at least one image")
    .max(8),
  colors: z.array(z.string().trim().min(1).max(30)).max(12).default([]),
  variants: z.array(variantInput).min(1, "Add at least one variant").max(12),
  specs: z.record(z.string(), z.string().max(200)).default({}),
  tags: z.array(z.string().trim().max(30)).max(20).default([]),
  featured: z.boolean().default(false),
  warrantyMonths: z.coerce.number().int().min(0).max(36).default(0),
});
export type ProductInput = z.infer<typeof productInput>;

export const orderStatusUpdate = z.object({
  status: z.enum(ORDER_STATUSES),
  note: z.string().trim().max(300).optional(),
  /** Rider fee in GH₵, needed when a delivery order goes out. */
  riderFee: z.coerce.number().min(0).max(100_000).optional(),
});

export const paymentStatusUpdate = z.object({
  status: z.enum(["pending", "paid", "failed", "refunded"]),
  reference: z.string().trim().max(60).optional(),
});

export const swapUpdate = z.object({
  status: z.enum(SWAP_STATUSES),
  quote: z.coerce.number().nonnegative().max(200_000).optional(),
  staffNotes: z.string().trim().max(1000).optional(),
});

export const couponInput = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{2,30}$/, "Letters, numbers, - and _ only"),
  description: z.string().trim().max(120).default(""),
  type: z.enum(["percent", "fixed"]),
  value: z.coerce.number().positive().max(100_000),
  minSubtotal: z.coerce.number().min(0).default(0),
  active: z.boolean().default(true),
  expiresAt: z.string().optional(),
  usageLimit: z.coerce.number().int().positive().optional(),
});

export const settingsInput = z.object({
  delivery: z.object({
    pickupFee: z.coerce.number().min(0).max(10_000),
    freeThreshold: z.coerce.number().min(0).max(1_000_000),
    fees: z
      .record(z.string().min(1).max(40), z.coerce.number().min(0).max(10_000))
      .refine((f) => f.default !== undefined, "A default fee is required"),
  }),
  announcement: z.object({
    enabled: z.boolean(),
    title: z.string().trim().max(24),
    highlight: z.string().trim().max(30),
    text: z.string().trim().max(60),
    ctaLabel: z.string().trim().max(24),
    href: z.string().trim().regex(/^\/[\w\-./?=&%]*$/, "Use an internal link such as /swap"),
  }),
});

export const reviewInput = z.object({
  rating: z.coerce.number().int().min(1, "Choose a star rating").max(5),
  title: z.string().trim().min(3, "Add a short title").max(80),
  body: z.string().trim().min(10, "Tell others a bit more (10+ characters)").max(1500),
});

export const contactInput = z
  .object({
    name: z.string().trim().min(2, "Enter your name").max(80),
    phone: z.union([ghanaPhone, z.literal("")]).optional().transform((v) => v || undefined),
    email: optionalEmail,
    topic: z.enum(["Product enquiry", "Order support", "Swap / trade-in", "Repairs", "Other"]),
    message: z.string().trim().min(10, "Message is too short").max(2000),
  })
  .refine((v) => v.phone || v.email, { message: "Give us a phone number or email to reply to", path: ["phone"] });

export const profileInput = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.union([ghanaPhone, z.literal("")]).optional().transform((v) => v || undefined),
});

const newPassword = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(200)
  .regex(/[A-Za-z]/, "Include a letter")
  .regex(/\d/, "Include a number");

export const passwordChangeInput = z.object({ current: z.string().min(1, "Enter your current password"), next: newPassword });
export const forgotInput = z.object({ email });
export const resetInput = z.object({ token: z.string().min(20).max(200), password: newPassword });

export const userInput = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  role: z.enum(["staff", "admin"]),
  password: newPassword,
});

/** Walk-in (in-store) sale recorded by staff — same pricing/stock rules as online. */
export const inStoreSaleSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, "Enter the customer's name").max(80),
    phone: ghanaPhone,
    email: optionalEmail,
  }),
  lines: z.array(cartLineInput).min(1, "Add at least one item").max(30),
  payment: z.object({ method: z.enum(["momo", "card", "cod", "bank"]), reference: z.string().trim().max(60).optional() }),
  couponCode: z.string().trim().toUpperCase().max(30).optional(),
  notes: z.string().trim().max(500).optional(),
});
export type InStoreSaleInput = z.infer<typeof inStoreSaleSchema>;
