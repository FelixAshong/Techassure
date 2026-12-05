import { requireStaff } from "@/server/auth/session";
import { db } from "@/server/db/store";
import { notFound } from "@/server/errors";
import { handler } from "@/server/http";
import { listCustomers } from "@/server/services/users";

/** CSV cell escaping, including spreadsheet formula-injection protection. */
function cell(v: unknown): string {
  let s = v === undefined || v === null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
const csv = (rows: unknown[][]) => rows.map((r) => r.map(cell).join(",")).join("\r\n");

/** GET /api/v1/admin/export/{orders|customers|subscribers} — staff only. */
export const GET = handler(async (_req: Request, ctx: { params: Promise<{ kind: string }> }) => {
  await requireStaff();
  const { kind } = await ctx.params;
  const data = await db();
  let body: string;

  if (kind === "orders") {
    body = csv([
      ["number", "created_at", "status", "customer", "phone", "email", "items", "subtotal", "discount", "delivery_fee", "total", "payment_method", "payment_status", "fulfilment", "city"],
      ...data.orders.map((o) => [
        o.number, o.createdAt, o.status, o.customer.name, o.customer.phone, o.customer.email,
        o.lines.map((l) => `${l.quantity}x ${l.name} (${l.variantLabel})`).join("; "),
        o.subtotal, o.discount, o.deliveryFee, o.total, o.payment.method, o.payment.status, o.delivery.method, o.delivery.city,
      ]),
    ]);
  } else if (kind === "customers") {
    body = csv([
      ["name", "phone", "email", "type", "orders", "lifetime_spend", "last_order"],
      ...(await listCustomers()).map((c) => [c.name, c.phone, c.email, c.id.startsWith("guest:") ? "guest" : "account", c.orderCount, c.totalSpent, c.lastOrderAt]),
    ]);
  } else if (kind === "subscribers") {
    body = csv([["email", "subscribed_at"], ...data.subscribers.map((x) => [x.email, x.createdAt])]);
  } else {
    throw notFound("Export");
  }

  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="techassure-${kind}-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
});
