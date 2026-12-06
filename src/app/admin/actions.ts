"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ZodError } from "zod";
import {
  couponInput,
  inStoreSaleSchema,
  orderStatusUpdate,
  paymentStatusUpdate,
  productInput,
  settingsInput,
  swapUpdate,
  userInput,
} from "@/lib/schemas";
import { endSession, requireAdmin, requireStaff } from "@/server/auth/session";
import { AppError } from "@/server/errors";
import { adjustStock, createProduct, removeProduct, updateProduct } from "@/server/services/catalog";
import { toggleCoupon, upsertCoupon } from "@/server/services/marketing";
import { setMessageStatus } from "@/server/services/messages";
import { recordInStoreSale, updateOrderStatus, updatePaymentStatus } from "@/server/services/orders";
import { moderateReview } from "@/server/services/reviews";
import { updateSettings } from "@/server/services/settings";
import { createStaffUser, updateUserAccess } from "@/server/services/users";
import { updateSwap } from "@/server/services/swaps";

/**
 * Admin mutations. Server Actions are reachable by direct POST, so every
 * action re-checks the session/role and validates its input — never trust the UI.
 */

export type ActionResult = { ok: boolean; message?: string; errors?: Record<string, string> };

function toResult(error: unknown): ActionResult {
  if (error instanceof ZodError) {
    return {
      ok: false,
      message: "Please fix the highlighted fields",
      errors: Object.fromEntries(error.issues.map((i) => [i.path.join("."), i.message])),
    };
  }
  if (error instanceof AppError) return { ok: false, message: error.message };
  console.error("[admin action]", error);
  return { ok: false, message: "Something went wrong" };
}

/** Storefront pages are statically rendered; refresh them after catalogue/stock changes. */
const refreshStore = () => revalidatePath("/", "layout");

// ─── Products ────────────────────────────────────────────────────────────────

export async function saveProduct(id: string | null, payload: unknown): Promise<ActionResult & { id?: string }> {
  try {
    const actor = await requireAdmin();
    const input = productInput.parse(payload);
    const product = id ? await updateProduct(id, input, actor) : await createProduct(input, actor);
    refreshStore();
    return { ok: true, message: id ? "Product saved" : "Product created", id: product.id };
  } catch (e) {
    return toResult(e);
  }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  try {
    const actor = await requireAdmin();
    const outcome = await removeProduct(id, actor);
    refreshStore();
    return { ok: true, message: outcome === "archived" ? "Product archived (it has order history)" : "Product deleted" };
  } catch (e) {
    return toResult(e);
  }
}

export async function setStock(productId: string, variantId: string, stock: number): Promise<ActionResult> {
  try {
    const actor = await requireStaff();
    if (!Number.isFinite(stock) || stock < 0 || stock > 100_000) return { ok: false, message: "Enter a stock level from 0 to 100,000" };
    await adjustStock(productId, variantId, stock, actor);
    refreshStore();
    return { ok: true, message: "Stock updated" };
  } catch (e) {
    return toResult(e);
  }
}

// ─── Orders ──────────────────────────────────────────────────────────────────

export async function changeOrderStatus(orderId: string, payload: unknown): Promise<ActionResult> {
  try {
    const actor = await requireStaff();
    const { status, note, riderFee } = orderStatusUpdate.parse(payload);
    await updateOrderStatus(orderId, status, actor, note, riderFee);
    if (status === "cancelled") refreshStore(); // stock released
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Order updated" };
  } catch (e) {
    return toResult(e);
  }
}

export async function changePaymentStatus(orderId: string, payload: unknown): Promise<ActionResult> {
  try {
    const actor = await requireStaff();
    const { status, reference } = paymentStatusUpdate.parse(payload);
    await updatePaymentStatus(orderId, status, actor, reference);
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Payment updated" };
  } catch (e) {
    return toResult(e);
  }
}

// ─── Swaps ───────────────────────────────────────────────────────────────────

export async function saveSwap(id: string, payload: unknown): Promise<ActionResult> {
  try {
    const actor = await requireStaff();
    await updateSwap(id, swapUpdate.parse(payload), actor);
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Swap request updated" };
  } catch (e) {
    return toResult(e);
  }
}

// ─── Coupons ─────────────────────────────────────────────────────────────────

export async function saveCoupon(payload: unknown): Promise<ActionResult> {
  try {
    const actor = await requireAdmin();
    await upsertCoupon(couponInput.parse(payload), actor);
    revalidatePath("/admin/coupons");
    return { ok: true, message: "Coupon saved" };
  } catch (e) {
    return toResult(e);
  }
}

export async function flipCoupon(code: string): Promise<ActionResult> {
  try {
    const actor = await requireAdmin();
    await toggleCoupon(code, actor);
    revalidatePath("/admin/coupons");
    return { ok: true };
  } catch (e) {
    return toResult(e);
  }
}

// ─── In-store sales ──────────────────────────────────────────────────────────

export async function recordSale(payload: unknown): Promise<ActionResult & { id?: string; number?: string }> {
  try {
    const actor = await requireStaff();
    const order = await recordInStoreSale(inStoreSaleSchema.parse(payload), actor);
    refreshStore(); // stock changed
    return { ok: true, message: `Sale ${order.number} recorded`, id: order.id, number: order.number };
  } catch (e) {
    return toResult(e);
  }
}

// ─── Reviews & messages ──────────────────────────────────────────────────────

export async function setReviewStatus(id: string, status: "approved" | "rejected"): Promise<ActionResult> {
  try {
    const actor = await requireStaff();
    await moderateReview(id, status, actor);
    refreshStore(); // ratings changed
    return { ok: true };
  } catch (e) {
    return toResult(e);
  }
}

export async function markMessage(id: string, status: "new" | "handled"): Promise<ActionResult> {
  try {
    const actor = await requireStaff();
    await setMessageStatus(id, status, actor);
    revalidatePath("/admin", "layout");
    return { ok: true };
  } catch (e) {
    return toResult(e);
  }
}

// ─── Users & settings (admin only) ───────────────────────────────────────────

export async function createUser(payload: unknown): Promise<ActionResult> {
  try {
    const actor = await requireAdmin();
    await createStaffUser(userInput.parse(payload), actor);
    revalidatePath("/admin/users");
    return { ok: true, message: "User created" };
  } catch (e) {
    return toResult(e);
  }
}

export async function setUserAccess(userId: string, patch: { role?: "customer" | "staff" | "admin"; disabled?: boolean }): Promise<ActionResult> {
  try {
    const actor = await requireAdmin();
    if (patch.role && !["customer", "staff", "admin"].includes(patch.role)) return { ok: false, message: "Invalid role" };
    await updateUserAccess(userId, patch, actor);
    revalidatePath("/admin/users");
    return { ok: true };
  } catch (e) {
    return toResult(e);
  }
}

export async function saveSettings(payload: unknown): Promise<ActionResult> {
  try {
    const actor = await requireAdmin();
    await updateSettings(settingsInput.parse(payload), actor);
    refreshStore(); // fees + banner shown on static pages
    return { ok: true, message: "Settings saved" };
  } catch (e) {
    return toResult(e);
  }
}

// ─── Session ─────────────────────────────────────────────────────────────────

export async function signOut() {
  await endSession();
  redirect("/admin/login");
}
