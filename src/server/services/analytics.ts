import "server-only";
import { sumMoney } from "@/lib/money";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/types";
import { db } from "@/server/db/store";
import { primaryVariant, totalStock } from "./catalog";

const DAY = 86_400_000;
const dayKey = (d: Date) => d.toISOString().slice(0, 10);

export async function dashboardStats(days = 14) {
  const { orders, products, swaps, subscribers } = await db();
  const live = orders.filter((o) => o.status !== "cancelled");
  const since = Date.now() - days * DAY;
  const prevSince = since - days * DAY;

  const inWindow = live.filter((o) => Date.parse(o.createdAt) >= since);
  const inPrev = live.filter((o) => {
    const t = Date.parse(o.createdAt);
    return t >= prevSince && t < since;
  });
  const revenue = sumMoney(inWindow.map((o) => o.total));
  const prevRevenue = sumMoney(inPrev.map((o) => o.total));

  // Daily revenue series (zero-filled).
  const series = Array.from({ length: days }, (_, i) => {
    const d = new Date(Date.now() - (days - 1 - i) * DAY);
    return { day: dayKey(d), revenue: 0, orders: 0 };
  });
  const byDay = new Map(series.map((s) => [s.day, s]));
  for (const o of inWindow) {
    const s = byDay.get(o.createdAt.slice(0, 10));
    if (s) {
      s.revenue = sumMoney([s.revenue, o.total]);
      s.orders += 1;
    }
  }

  const statusCounts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0])) as Record<OrderStatus, number>;
  for (const o of orders) statusCounts[o.status] += 1;

  const unitsByProduct = new Map<string, { name: string; units: number; revenue: number }>();
  for (const o of inWindow) {
    for (const l of o.lines) {
      const row = unitsByProduct.get(l.productId) ?? { name: l.name, units: 0, revenue: 0 };
      row.units += l.quantity;
      row.revenue = sumMoney([row.revenue, l.unitPrice * l.quantity]);
      unitsByProduct.set(l.productId, row);
    }
  }

  const lowStock = products
    .filter((p) => p.status === "active")
    .flatMap((p) =>
      p.variants
        .filter((v) => v.stock <= 2)
        .map((v) => ({ productId: p.id, name: p.name, variant: v.label, stock: v.stock, sku: v.sku })),
    )
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 8);

  const inventoryValue = sumMoney(
    products.filter((p) => p.status === "active").flatMap((p) => p.variants.map((v) => v.price * v.stock)),
  );

  return {
    days,
    revenue,
    revenueChange: prevRevenue ? (revenue - prevRevenue) / prevRevenue : null,
    orders: inWindow.length,
    ordersChange: inPrev.length ? (inWindow.length - inPrev.length) / inPrev.length : null,
    avgOrderValue: inWindow.length ? Math.round(revenue / inWindow.length) : 0,
    awaitingAction: statusCounts.pending + statusCounts.confirmed,
    series,
    statusCounts,
    topProducts: [...unitsByProduct.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5),
    lowStock,
    inventoryValue,
    activeProducts: products.filter((p) => p.status === "active").length,
    outOfStock: products.filter((p) => p.status === "active" && totalStock(p) === 0).length,
    openSwaps: swaps.filter((s) => ["submitted", "reviewing", "quoted"].includes(s.status)).length,
    subscribers: subscribers.length,
    recentOrders: orders.slice(0, 6),
    cheapestActive: products.length ? Math.min(...products.map((p) => primaryVariant(p).price)) : 0,
  };
}

export async function auditLog(limit = 200) {
  return (await db()).audit.slice(0, limit);
}
