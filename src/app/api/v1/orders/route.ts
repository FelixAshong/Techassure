import { revalidatePath } from "next/cache";
import { checkoutSchema } from "@/lib/schemas";
import { currentUser } from "@/server/auth/session";
import { handler, ok, parseJson, rateLimit } from "@/server/http";
import { placeOrder } from "@/server/services/orders";

/** POST /api/v1/orders — checkout. Prices and stock are resolved server-side. */
export const POST = handler(async (req: Request) => {
  rateLimit(req, "checkout", 8);
  const input = await parseJson(req, checkoutSchema);
  const user = await currentUser();
  const order = await placeOrder(input, user?.id);
  revalidatePath("/", "layout"); // stock changed
  return ok(
    { number: order.number, total: order.total, status: order.status, payment: order.payment.status },
    { status: 201 },
  );
});
