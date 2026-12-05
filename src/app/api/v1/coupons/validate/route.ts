import { couponCodeSchema } from "@/lib/schemas";
import { handler, ok, parseJson, rateLimit } from "@/server/http";
import { validateCoupon } from "@/server/services/marketing";

export const POST = handler(async (req: Request) => {
  rateLimit(req, "coupon", 15);
  const { code, subtotal } = await parseJson(req, couponCodeSchema);
  return ok(await validateCoupon(code, subtotal));
});
