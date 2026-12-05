import { requireUser } from "@/server/auth/session";
import { handler, ok } from "@/server/http";
import { ordersForUser } from "@/server/services/orders";

export const GET = handler(async () => {
  const user = await requireUser();
  return ok(await ordersForUser(user.id));
});
