import { db } from "@/server/db/store";
import { ok } from "@/server/http";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await db();
  return ok({ status: "ok", products: data.products.length, orders: data.orders.length, time: new Date().toISOString() });
}
