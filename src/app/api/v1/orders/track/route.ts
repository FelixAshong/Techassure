import { trackSchema } from "@/lib/schemas";
import { handler, ok, parseJson, rateLimit } from "@/server/http";
import { trackOrder } from "@/server/services/orders";

/** POST /api/v1/orders/track { number, phone } — phone must match the order. */
export const POST = handler(async (req: Request) => {
  rateLimit(req, "track", 20);
  const { number, phone } = await parseJson(req, trackSchema);
  const o = await trackOrder(number, phone);
  return ok({
    number: o.number,
    status: o.status,
    createdAt: o.createdAt,
    total: o.total,
    delivery: { method: o.delivery.method, branch: o.delivery.branch, city: o.delivery.city, region: o.delivery.region, riderFee: o.delivery.riderFee },
    payment: { method: o.payment.method, status: o.payment.status },
    lines: o.lines.map(({ name, variantLabel, color, image, quantity, unitPrice }) => ({
      name, variantLabel, color, image, quantity, unitPrice,
    })),
    timeline: o.timeline.map(({ status, at, note }) => ({ status, at, note })),
  });
});
