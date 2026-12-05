import { endSession } from "@/server/auth/session";
import { handler, ok } from "@/server/http";

export const POST = handler(async () => {
  await endSession();
  return ok({ signedOut: true });
});
