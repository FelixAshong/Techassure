import { registerSchema } from "@/lib/schemas";
import { startSession } from "@/server/auth/session";
import { handler, ok, parseJson, rateLimit } from "@/server/http";
import { registerCustomer } from "@/server/services/users";

export const POST = handler(async (req: Request) => {
  rateLimit(req, "register", 5);
  const user = await registerCustomer(await parseJson(req, registerSchema));
  await startSession(user);
  return ok(user, { status: 201 });
});
