import { loginSchema } from "@/lib/schemas";
import { startSession } from "@/server/auth/session";
import { handler, ok, parseJson, rateLimit } from "@/server/http";
import { authenticate } from "@/server/services/users";

export const POST = handler(async (req: Request) => {
  rateLimit(req, "login", 10);
  const user = await authenticate(await parseJson(req, loginSchema));
  await startSession(user);
  return ok(user);
});
