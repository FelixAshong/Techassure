import { createHmac, timingSafeEqual } from "node:crypto";
import type { Role } from "@/lib/types";

/**
 * Stateless signed session token: base64url(JSON payload).base64url(HMAC-SHA256).
 * Pure module (no Next.js imports) so the proxy, route handlers and tests share it.
 */

export type SessionPayload = { uid: string; role: Role; name: string; exp: number };

export const SESSION_COOKIE = "ta_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const DEV_SECRET = "dev-only-insecure-secret-change-me-0000000000";

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEV_SECRET !== "1") {
    throw new Error("SESSION_SECRET (32+ chars) must be set in production");
  }
  return DEV_SECRET;
}

const sign = (data: string) => createHmac("sha256", secret()).update(data).digest("base64url");

export function createToken(p: Omit<SessionPayload, "exp">, ttl = SESSION_TTL_SECONDS): string {
  const payload: SessionPayload = { ...p, exp: Math.floor(Date.now() / 1000) + ttl };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function verifyToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const expected = Buffer.from(sign(body));
  const actual = Buffer.from(mac);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as SessionPayload;
    if (typeof payload.exp !== "number" || payload.exp * 1000 < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}
