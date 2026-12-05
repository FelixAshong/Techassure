import { currentUser } from "@/server/auth/session";
import { handler, ok } from "@/server/http";

export const GET = handler(async () => ok(await currentUser()));
