import { requireUser } from "@/server/auth/session";
import { handler, ok } from "@/server/http";
import { swapsForUser } from "@/server/services/swaps";

export const GET = handler(async () => {
  const user = await requireUser();
  return ok(await swapsForUser(user.id, user.phone));
});
