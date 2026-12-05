import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import type { PublicUser, Role } from "@/lib/types";
import { db } from "@/server/db/store";
import { forbidden, unauthorized } from "@/server/errors";
import { toPublicUser } from "@/server/services/users";
import { createToken, SESSION_COOKIE, SESSION_TTL_SECONDS, verifyToken } from "./token";

export async function startSession(user: PublicUser) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, createToken({ uid: user.id, role: user.role, name: user.name }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/**
 * Authoritative session check: verifies the signature AND that the user still
 * exists with the same role (so demoted/deleted users lose access immediately).
 * Memoised per request.
 */
export const currentUser = cache(async (): Promise<PublicUser | null> => {
  const payload = verifyToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!payload) return null;
  const user = (await db()).users.find((u) => u.id === payload.uid);
  if (!user || user.disabled || user.role !== payload.role) return null;
  return toPublicUser(user);
});

export async function requireUser(): Promise<PublicUser> {
  const user = await currentUser();
  if (!user) throw unauthorized();
  return user;
}

const STAFF_ROLES: Role[] = ["admin", "staff"];

/** Staff can operate the portal; only admins manage catalogue pricing/coupons/users. */
export async function requireStaff(): Promise<PublicUser> {
  const user = await requireUser();
  if (!STAFF_ROLES.includes(user.role)) throw forbidden();
  return user;
}

export async function requireAdmin(): Promise<PublicUser> {
  const user = await requireUser();
  if (user.role !== "admin") throw forbidden();
  return user;
}
