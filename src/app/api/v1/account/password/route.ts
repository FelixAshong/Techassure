import { passwordChangeInput } from "@/lib/schemas";
import { requireUser } from "@/server/auth/session";
import { handler, ok, parseJson, rateLimit } from "@/server/http";
import { changePassword } from "@/server/services/users";

export const POST = handler(async (req: Request) => {
  rateLimit(req, "password", 5);
  const user = await requireUser();
  const { current, next } = await parseJson(req, passwordChangeInput);
  await changePassword(user.id, current, next);
  return ok({ changed: true });
});
