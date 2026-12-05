import { newsletterSchema } from "@/lib/schemas";
import { handler, ok, parseJson, rateLimit } from "@/server/http";
import { subscribe } from "@/server/services/marketing";

export const POST = handler(async (req: Request) => {
  rateLimit(req, "newsletter", 5);
  const { email } = await parseJson(req, newsletterSchema);
  return ok(await subscribe(email), { status: 201 });
});
