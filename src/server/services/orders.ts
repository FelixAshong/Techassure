import "server-only";
import { toCedis, toPesewas } from "@/lib/money";
import { leadImage } from "@/lib/product";
import { quote } from "@/lib/pricing";
import { branchFor } from "@/lib/store-info";
import type { CheckoutInput, InStoreSaleInput } from "@/lib/schemas";
import type {
  Order,
  OrderLine,
  OrderStatus,
  PaymentStatus,
  PublicUser,
} from "@/lib/types";
import { audit, newId, nowIso, nextNumber } from "@/server/db/ids";
import { db, transact, type Database } from "@/server/db/store";
import { badRequest, conflict, notFound } from "@/server/errors";
import { notify } from "./notify";
import { charge } from "./payments";

/** Allowed lifecycle moves. Anything else is rejected. */
export const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["ready", "out_for_delivery", "cancelled"],
  ready: ["delivered", "cancelled"],
  out_for_delivery: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

const samePhone = (a: string, b: string) => a.replace(/^\+233/, "0") === b.replace(/^\+233/, "0");

/**
 * Places an order atomically: prices come from the catalogue (never the
 * client), stock is checked and reserved, the coupon is applied and counted.
 */
/**
 * Validates lines against the live catalogue (active product, real variant,
 * enough stock) and returns priced order lines. Throws 409 with every problem.
 */
function priceLines(draft: Database, items: CheckoutInput["lines"]): OrderLine[] {
  const lines: OrderLine[] = [];
  const problems: string[] = [];
  for (const item of items) {
    const product = draft.products.find((p) => p.id === item.productId && p.status === "active");
    const variant = product?.variants.find((v) => v.id === item.variantId);
    if (!product || !variant) {
      problems.push("An item in your cart is no longer available");
      continue;
    }
    const already = lines.filter((l) => l.variantId === variant.id).reduce((n, l) => n + l.quantity, 0);
    if (variant.stock < already + item.quantity) {
      problems.push(
        variant.stock === 0
          ? `${product.name} (${variant.label}) is sold out`
          : `Only ${variant.stock} left of ${product.name} (${variant.label})`,
      );
      continue;
    }
    lines.push({
      productId: product.id,
      variantId: variant.id,
      name: product.name,
      variantLabel: variant.label,
      color: item.color && product.colors.includes(item.color) ? item.color : undefined,
      image: leadImage(product),
      unitPrice: variant.price,
      quantity: item.quantity,
    });
  }
  if (problems.length) throw conflict(problems[0], { problems });
  return lines;
}

function applyCoupon(draft: Database, code: string | undefined) {
  if (!code) return undefined;
  const coupon = draft.coupons.find((c) => c.code === code);
  if (!coupon) throw badRequest("That discount code is not valid");
  return coupon;
}

function reserveStock(draft: Database, lines: OrderLine[]) {
  for (const l of lines) {
    const v = draft.products.find((p) => p.id === l.productId)!.variants.find((x) => x.id === l.variantId)!;
    v.stock -= l.quantity;
  }
}

/**
 * Places an order atomically: prices come from the catalogue (never the
 * client), stock is checked and reserved, the coupon is applied and counted.
 */
export async function placeOrder(input: CheckoutInput, userId?: string): Promise<Order> {
  const order = await transact((draft) => {
    const lines = priceLines(draft, input.lines);
    const coupon = applyCoupon(draft, input.couponCode);

    const totals = quote(lines, input.delivery, coupon, draft.settings.delivery);
    if (coupon && totals.discount === 0) throw badRequest("That discount code can't be applied to this order");

    reserveStock(draft, lines);
    if (coupon) coupon.usageCount += 1;

    const now = nowIso();
    const created: Order = {
      id: newId(),
      number: nextNumber(draft, "order"),
      userId,
      customer: input.customer,
      lines,
      subtotal: totals.subtotal,
      discount: totals.discount,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      couponCode: coupon?.code,
      delivery:
        input.delivery.method === "pickup"
          ? { method: "pickup", branch: branchFor(input.delivery.branch).city }
          : {
              method: "delivery",
              region: input.delivery.region,
              city: input.delivery.city,
              address: input.delivery.address,
              houseInfo: input.delivery.houseInfo || undefined,
              altPhone: input.delivery.altPhone,
              riderNote: input.delivery.riderNote || undefined,
            },
      payment: { method: input.payment.method, status: "pending", momoNetwork: input.payment.momoNetwork },
      status: "pending",
      timeline: [{ status: "pending", at: now, note: "Order placed online" }],
      notes: input.notes,
      channel: "online",
      createdAt: now,
      updatedAt: now,
    };
    draft.orders.unshift(created);
    notify.orderPlaced(draft, created);
    return created;
  });

  // Payment happens outside the stock transaction; result is recorded after.
  const result = await charge(order, order.payment.method);
  return transact((draft) => {
    const o = draft.orders.find((x) => x.id === order.id)!;
    o.payment.status = result.status;
    o.payment.reference = result.reference;
    if (result.status === "paid") {
      o.status = "confirmed";
      o.timeline.push({ status: "confirmed", at: nowIso(), note: "Payment received" });
    }
    o.updatedAt = nowIso();
    return o;
  });
}

export async function getOrderByNumber(number: string): Promise<Order | undefined> {
  return (await db()).orders.find((o) => o.number === number.toUpperCase());
}

/** Public tracking requires the phone used at checkout, so numbers can't be enumerated. */
export async function trackOrder(number: string, phone: string): Promise<Order> {
  const order = await getOrderByNumber(number);
  if (!order || !samePhone(order.customer.phone, phone)) throw notFound("Order");
  return order;
}

export async function ordersForUser(userId: string): Promise<Order[]> {
  return (await db()).orders.filter((o) => o.userId === userId);
}

export type OrderQuery = { status?: OrderStatus; q?: string };

export async function listOrders(q: OrderQuery = {}): Promise<Order[]> {
  const term = q.q?.toLowerCase().trim();
  return (await db()).orders.filter(
    (o) =>
      (!q.status || o.status === q.status) &&
      (!term ||
        o.number.toLowerCase().includes(term) ||
        o.customer.name.toLowerCase().includes(term) ||
        o.customer.phone.includes(term)),
  );
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  actor: PublicUser,
  note?: string,
  riderFee?: number,
): Promise<Order> {
  return transact((draft) => {
    const order = draft.orders.find((o) => o.id === id);
    if (!order) throw notFound("Order");
    if (!ORDER_TRANSITIONS[order.status].includes(status)) {
      throw conflict(`Can't move an order from "${order.status}" to "${status}"`);
    }
    if (status === "cancelled") {
      for (const l of order.lines) {
        const v = draft.products.find((p) => p.id === l.productId)?.variants.find((x) => x.id === l.variantId);
        if (v) v.stock += l.quantity; // release reserved stock
      }
      if (order.payment.status === "paid") order.payment.status = "refunded";
    }
    if (status === "delivered" && order.payment.method === "cod") order.payment.status = "paid";
    // Online delivery orders tell the customer the rider fee when they go out (SMS, WhatsApp, email).
    if (status === "out_for_delivery" && order.channel !== "in_store" && order.delivery.method === "delivery") {
      if (riderFee === undefined) throw badRequest("Enter the delivery fee the customer pays our rider.");
      order.delivery.riderFee = riderFee;
    }

    order.status = status;
    order.timeline.push({ status, at: nowIso(), note, by: actor.name });
    order.updatedAt = nowIso();
    if (order.channel !== "in_store") notify.orderStatus(draft, order);
    audit(draft, { actor: actor.email, action: "order.status", entity: "order", entityId: order.number, detail: status });
    return order;
  });
}

export async function updatePaymentStatus(
  id: string,
  status: PaymentStatus,
  actor: PublicUser,
  reference?: string,
): Promise<Order> {
  return transact((draft) => {
    const order = draft.orders.find((o) => o.id === id);
    if (!order) throw notFound("Order");
    order.payment.status = status;
    if (reference) order.payment.reference = reference;
    order.updatedAt = nowIso();
    audit(draft, { actor: actor.email, action: "order.payment", entity: "order", entityId: order.number, detail: status });
    return order;
  });
}

/**
 * Records a walk-in sale made at the shop counter so stock and reports stay
 * accurate. Same catalogue pricing, stock checks and coupons as online orders;
 * the order is created as paid (unless bank transfer) and handed over.
 */
export async function recordInStoreSale(input: InStoreSaleInput, actor: PublicUser): Promise<Order> {
  return transact((draft) => {
    const lines = priceLines(draft, input.lines);
    const coupon = applyCoupon(draft, input.couponCode);
    const totals = quote(lines, { method: "pickup" }, coupon, draft.settings.delivery);
    if (coupon && totals.discount === 0) throw badRequest("That discount code can't be applied to this sale");
    reserveStock(draft, lines);
    if (coupon) coupon.usageCount += 1;

    const now = nowIso();
    const paid = input.payment.method !== "bank";
    const order: Order = {
      id: newId(),
      number: nextNumber(draft, "order"),
      customer: input.customer,
      lines,
      subtotal: totals.subtotal,
      discount: totals.discount,
      deliveryFee: 0,
      total: toCedis(toPesewas(totals.subtotal) - toPesewas(totals.discount)),
      couponCode: coupon?.code,
      delivery: { method: "pickup" },
      payment: { method: input.payment.method, status: paid ? "paid" : "pending", reference: input.payment.reference },
      status: paid ? "delivered" : "confirmed",
      timeline: [
        { status: "pending", at: now, note: "In-store sale", by: actor.name },
        { status: paid ? "delivered" : "confirmed", at: now, note: paid ? "Paid and handed over at the counter" : "Awaiting bank transfer", by: actor.name },
      ],
      notes: input.notes,
      channel: "in_store",
      createdAt: now,
      updatedAt: now,
    };
    draft.orders.unshift(order);
    audit(draft, { actor: actor.email, action: "order.in_store", entity: "order", entityId: order.number, detail: `GH₵${order.total}` });
    return order;
  });
}
