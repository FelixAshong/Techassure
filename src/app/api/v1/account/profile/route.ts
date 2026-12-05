import { profileInput } from "@/lib/schemas";
import { requireUser } from "@/server/auth/session";
import { handler, ok, parseJson } from "@/server/http";
import { updateProfile } from "@/server/services/users";

export const PATCH = handler(async (req: Request) => {
  const user = await requireUser();
  return ok(await updateProfile(user.id, await parseJson(req, profileInput)));
});
