import "server-only";
import { z } from "zod";
import { createHash, randomBytes } from "node:crypto";
import type { loginSchema, profileInput, registerSchema, userInput } from "@/lib/schemas";
import type { PublicUser, User } from "@/lib/types";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { audit, newId, nowIso } from "@/server/db/ids";
import { db, transact } from "@/server/db/store";
import { AppError, badRequest, conflict, notFound } from "@/server/errors";
import { notify } from "./notify";

export function toPublicUser(user: User): PublicUser {
  const { passwordHash: _omit, ...rest } = user;
  void _omit;
  return rest;
}

export async function registerCustomer(input: z.infer<typeof registerSchema>): Promise<PublicUser> {
  const passwordHash = await hashPassword(input.password);
  return transact((draft) => {
    if (draft.users.some((u) => u.email === input.email)) {
      throw conflict("An account with this email already exists");
    }
    const user: User = {
      id: newId(),
      name: input.name,
      email: input.email,
      phone: input.phone,
      role: "customer",
      passwordHash,
      createdAt: nowIso(),
    };
    draft.users.push(user);
    return toPublicUser(user);
  });
}

// Equalise timing for unknown emails so login can't be used to enumerate accounts.
const DUMMY_HASH =
  "scrypt$AAAAAAAAAAAAAAAAAAAAAA$" + Buffer.alloc(64).toString("base64url");

export async function authenticate(input: z.infer<typeof loginSchema>): Promise<PublicUser> {
  const user = (await db()).users.find((u) => u.email === input.email);
  const ok = await verifyPassword(input.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) throw new AppError(401, "invalid_credentials", "Incorrect email or password");
  if (user.disabled) throw new AppError(403, "account_disabled", "This account has been disabled. Please contact the store.");
  await transact((draft) => {
    const u = draft.users.find((x) => x.id === user.id);
    if (u) u.lastLoginAt = nowIso();
  });
  return toPublicUser(user);
}

export type CustomerRow = PublicUser & { orderCount: number; totalSpent: number; lastOrderAt?: string };

/** Registered customers plus guest checkouts (grouped by phone). */
export async function listCustomers(): Promise<CustomerRow[]> {
  const { users, orders } = await db();
  const rows = new Map<string, CustomerRow>();

  for (const u of users.filter((x) => x.role === "customer")) {
    rows.set(u.id, { ...toPublicUser(u), orderCount: 0, totalSpent: 0 });
  }
  for (const o of orders) {
    const key = o.userId ?? `guest:${o.customer.phone}`;
    const row =
      rows.get(key) ??
      ({
        id: key,
        name: o.customer.name,
        email: o.customer.email ?? "",
        phone: o.customer.phone,
        role: "customer",
        createdAt: o.createdAt,
        orderCount: 0,
        totalSpent: 0,
      } satisfies CustomerRow);
    row.orderCount += 1;
    if (o.status !== "cancelled") row.totalSpent += o.total;
    if (!row.lastOrderAt || o.createdAt > row.lastOrderAt) row.lastOrderAt = o.createdAt;
    rows.set(key, row);
  }
  return [...rows.values()].sort((a, b) => b.totalSpent - a.totalSpent);
}

// ─── Self-service account ────────────────────────────────────────────────────

export async function updateProfile(userId: string, input: z.infer<typeof profileInput>): Promise<PublicUser> {
  return transact((draft) => {
    const u = draft.users.find((x) => x.id === userId);
    if (!u) throw notFound("User");
    u.name = input.name;
    u.phone = input.phone;
    return toPublicUser(u);
  });
}

export async function changePassword(userId: string, current: string, next: string): Promise<void> {
  const user = (await db()).users.find((u) => u.id === userId);
  if (!user || !(await verifyPassword(current, user.passwordHash))) throw badRequest("Your current password is incorrect");
  const hash = await hashPassword(next);
  await transact((draft) => {
    draft.users.find((u) => u.id === userId)!.passwordHash = hash;
  });
}

const RESET_TTL_MS = 30 * 60 * 1000;
const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

/** Always resolves the same way whether or not the email exists (no account enumeration). */
export async function requestPasswordReset(email: string): Promise<void> {
  await transact((draft) => {
    const now = Date.now();
    draft.resetTokens = draft.resetTokens.filter((t) => Date.parse(t.expiresAt) > now);
    const user = draft.users.find((u) => u.email === email && !u.disabled);
    if (!user) return;
    const token = randomBytes(32).toString("base64url");
    draft.resetTokens = draft.resetTokens.filter((t) => t.userId !== user.id);
    draft.resetTokens.push({ tokenHash: sha256(token), userId: user.id, expiresAt: new Date(now + RESET_TTL_MS).toISOString() });
    notify.passwordReset(draft, user.email, token);
  });
}

export async function resetPassword(token: string, password: string): Promise<void> {
  const hash = await hashPassword(password);
  await transact((draft) => {
    const t = draft.resetTokens.find((x) => x.tokenHash === sha256(token));
    if (!t || Date.parse(t.expiresAt) < Date.now()) throw badRequest("This reset link is invalid or has expired");
    const user = draft.users.find((u) => u.id === t.userId);
    if (!user) throw badRequest("This reset link is invalid or has expired");
    user.passwordHash = hash;
    draft.resetTokens = draft.resetTokens.filter((x) => x.userId !== user.id); // single use
  });
}

// ─── Admin: user management ─────────────────────────────────────────────────

export async function listUsers(): Promise<PublicUser[]> {
  return (await db()).users.map(toPublicUser).sort((a, b) => (a.role === b.role ? a.name.localeCompare(b.name) : a.role === "admin" ? -1 : 1));
}

export async function createStaffUser(input: z.infer<typeof userInput>, actor: PublicUser): Promise<PublicUser> {
  const passwordHash = await hashPassword(input.password);
  return transact((draft) => {
    if (draft.users.some((u) => u.email === input.email)) throw conflict("A user with this email already exists");
    const user: User = { id: newId(), name: input.name, email: input.email, role: input.role, passwordHash, createdAt: nowIso() };
    draft.users.push(user);
    audit(draft, { actor: actor.email, action: "user.create", entity: "user", entityId: user.email, detail: user.role });
    return toPublicUser(user);
  });
}

export async function updateUserAccess(
  userId: string,
  patch: { role?: User["role"]; disabled?: boolean },
  actor: PublicUser,
): Promise<void> {
  await transact((draft) => {
    if (userId === actor.id) throw badRequest("You can't change your own role or disable yourself");
    const u = draft.users.find((x) => x.id === userId);
    if (!u) throw notFound("User");
    if (patch.role) u.role = patch.role;
    if (patch.disabled !== undefined) u.disabled = patch.disabled;
    const admins = draft.users.filter((x) => x.role === "admin" && !x.disabled);
    if (admins.length === 0) throw badRequest("At least one active admin is required");
    audit(draft, {
      actor: actor.email,
      action: "user.access",
      entity: "user",
      entityId: u.email,
      detail: `${u.role}${u.disabled ? " (disabled)" : ""}`,
    });
  });
}
