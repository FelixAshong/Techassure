import { contactInput } from "@/lib/schemas";
import { handler, ok, parseJson, rateLimit } from "@/server/http";
import { createMessage } from "@/server/services/messages";

/** POST /api/v1/contact — contact form → staff inbox. */
export const POST = handler(async (req: Request) => {
  rateLimit(req, "contact", 5);
  const msg = await createMessage(await parseJson(req, contactInput));
  return ok({ id: msg.id }, { status: 201 });
});
