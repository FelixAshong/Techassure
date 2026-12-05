import "server-only";
import { ZodError, type ZodType } from "zod";
import { AppError, badRequest } from "./errors";

/** API data is live (stock, orders, sessions): never let browsers or proxies cache it. */
const NO_STORE = { "Cache-Control": "no-store" };

/** Uniform JSON envelope: { data } on success, { error: { code, message, details } } on failure. */
export const ok = <T>(data: T, init?: ResponseInit) =>
  Response.json({ data }, { ...init, headers: { ...NO_STORE, ...init?.headers } });

export function fail(error: unknown): Response {
  if (error instanceof ZodError) {
    return Response.json(
      {
        error: {
          code: "validation_error",
          message: error.issues[0]?.message ?? "Invalid input",
          details: error.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
        },
      },
      { status: 422, headers: NO_STORE },
    );
  }
  if (error instanceof AppError) {
    return Response.json(
      { error: { code: error.code, message: error.message, details: error.details } },
      { status: error.status, headers: NO_STORE },
    );
  }
  console.error("[api] unhandled error", error);
  return Response.json(
    { error: { code: "internal_error", message: "Something went wrong. Please try again." } },
    { status: 500, headers: NO_STORE },
  );
}

/** Wraps a route handler so every thrown error becomes a typed JSON response. */
export function handler<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await fn(...args);
    } catch (error) {
      return fail(error);
    }
  };
}

export async function parseJson<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw badRequest("Request body must be valid JSON");
  }
  return schema.parse(body);
}

/**
 * Minimal fixed-window rate limiter (per process) for public write endpoints.
 * Swap for a shared store (Redis/Upstash) when running multiple instances.
 */
const buckets = new Map<string, { count: number; resetAt: number }>();
export function rateLimit(req: Request, key: string, limit = 10, windowMs = 60_000) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const id = `${key}:${ip}`;
  const now = Date.now();
  const b = buckets.get(id);
  if (!b || b.resetAt < now) {
    buckets.set(id, { count: 1, resetAt: now + windowMs });
    return;
  }
  b.count += 1;
  if (b.count > limit) throw new AppError(429, "rate_limited", "Too many requests — please wait a minute");
}
