import { swapSchema } from "@/lib/schemas";
import { handler, ok, parseJson, rateLimit } from "@/server/http";
import { currentUser } from "@/server/auth/session";
import { createSwapRequest } from "@/server/services/swaps";

/** POST /api/v1/swaps — trade-in / sell-your-device request. */
export const POST = handler(async (req: Request) => {
  rateLimit(req, "swap", 5);
  const input = await parseJson(req, swapSchema);
  const swap = await createSwapRequest(input, (await currentUser())?.id);
  return ok({ number: swap.number, estimate: swap.estimate, status: swap.status }, { status: 201 });
});
