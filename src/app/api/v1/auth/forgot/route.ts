import { forgotInput } from "@/lib/schemas";
import { handler, ok, parseJson, rateLimit } from "@/server/http";
import { requestPasswordReset } from "@/server/services/users";

/** Always 200 — never reveals whether an account exists. */
export const POST = handler(async (req: Request) => {
  rateLimit(req, "forgot", 5);
  await requestPasswordReset((await parseJson(req, forgotInput)).email);
  return ok({ sent: true });
});
