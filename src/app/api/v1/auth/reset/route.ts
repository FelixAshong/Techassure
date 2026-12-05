import { resetInput } from "@/lib/schemas";
import { handler, ok, parseJson, rateLimit } from "@/server/http";
import { resetPassword } from "@/server/services/users";

export const POST = handler(async (req: Request) => {
  rateLimit(req, "reset", 10);
  const { token, password } = await parseJson(req, resetInput);
  await resetPassword(token, password);
  return ok({ reset: true });
});
