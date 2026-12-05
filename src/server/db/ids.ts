import { randomUUID } from "node:crypto";
import type { AuditEntry } from "@/lib/types";
import type { Database } from "./store";

export const newId = () => randomUUID();
export const nowIso = () => new Date().toISOString();

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\+/g, " plus ") // "Galaxy S25+" must not collide with "Galaxy S25"
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export function uniqueSlug(draft: Database, base: string, ignoreId?: string): string {
  const root = slugify(base) || "product";
  let slug = root;
  for (let i = 2; draft.products.some((p) => p.slug === slug && p.id !== ignoreId); i++) {
    slug = `${root}-${i}`;
  }
  return slug;
}

/** Human-friendly sequential reference, e.g. TA-100231 / SW-20017. */
export function nextNumber(draft: Database, kind: "order" | "swap"): string {
  draft.counters[kind] += 1;
  return `${kind === "order" ? "TA" : "SW"}-${draft.counters[kind]}`;
}

/** Append-only audit trail of staff actions (kept to the latest 1,000). */
export function audit(
  draft: Database,
  entry: Omit<AuditEntry, "id" | "at">,
) {
  draft.audit.unshift({ id: newId(), at: nowIso(), ...entry });
  if (draft.audit.length > 1000) draft.audit.length = 1000;
}
