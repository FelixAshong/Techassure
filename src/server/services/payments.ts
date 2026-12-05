import "server-only";
import { randomBytes } from "node:crypto";
import type { Order, PaymentMethod, PaymentStatus } from "@/lib/types";

/**
 * Payment integration seam. Currently a mock that simulates an instant,
 * successful charge for MoMo and card. Replace `charge` with a real provider
 * (Paystack / Hubtel) in the integrations phase — callers don't change.
 */
export type ChargeResult = { status: PaymentStatus; reference?: string };

export async function charge(order: Pick<Order, "total" | "number">, method: PaymentMethod): Promise<ChargeResult> {
  if (method === "cod" || method === "bank") return { status: "pending" };
  return { status: "paid", reference: `MOCK-${randomBytes(5).toString("hex").toUpperCase()}` };
}
