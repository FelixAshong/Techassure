import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import type {
  AuditEntry,
  ContactMessage,
  Coupon,
  Order,
  OutboxMessage,
  PasswordResetToken,
  Product,
  Review,
  StoreSettings,
  Subscriber,
  SwapRequest,
  User,
} from "@/lib/types";
import { migrate } from "./migrations";
import { buildSeed } from "./seed";

/**
 * Mock persistence: a single JSON document on disk, cached in memory.
 *
 * - Reads return the in-memory snapshot (treat as read-only).
 * - Writes go through `transact`, which serialises callers, runs the mutation
 *   against a deep copy, and only commits (memory + disk) if it succeeds —
 *   so a thrown error leaves the database untouched.
 *
 * This is the seam for the real database: services only use `db()` and
 * `transact()`, so swapping in Postgres/Prisma later touches this folder only.
 * Safe across Next.js workers on one machine (file lock + change detection);
 * not intended for multiple servers — that's what the real database is for.
 */

export const SCHEMA_VERSION = 5;

export type Database = {
  version: number;
  products: Product[];
  orders: Order[];
  users: User[];
  swaps: SwapRequest[];
  coupons: Coupon[];
  subscribers: Subscriber[];
  audit: AuditEntry[];
  reviews: Review[];
  messages: ContactMessage[];
  outbox: OutboxMessage[];
  resetTokens: PasswordResetToken[];
  settings: StoreSettings;
  counters: { order: number; swap: number };
};

/** `stamp` identifies the file version the cache was read from (mtime + size). */
type State = { data: Database | null; stamp: string | null; queue: Promise<unknown> };

const g = globalThis as typeof globalThis & { __taStore?: State };
const state: State = (g.__taStore ??= { data: null, stamp: null, queue: Promise.resolve() });

/** True when the filesystem can't be written (e.g. serverless); the store then lives in memory only. */
let memoryOnly = false;

function dataFile() {
  const dir = process.env.DATA_DIR ?? path.join(process.cwd(), ".data");
  return path.join(dir, "db.json");
}

async function fileStamp(): Promise<string | null> {
  try {
    const st = await stat(dataFile());
    return `${st.mtimeMs}:${st.size}`;
  } catch {
    return null;
  }
}

async function persist(data: Database) {
  if (memoryOnly) return;
  const file = dataFile();
  try {
    await mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.${randomUUID()}.tmp`;
    await writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
    await rename(tmp, file); // atomic replace: readers never see a half-written file
    state.stamp = await fileStamp();
  } catch (error) {
    memoryOnly = true;
    console.warn("[db] could not persist mock database, continuing in memory:", (error as Error).message);
  }
}

async function readFromDisk(): Promise<Database> {
  try {
    const parsed = JSON.parse(await readFile(dataFile(), "utf8")) as Database;
    if (parsed.version === SCHEMA_VERSION) return parsed;
    const migrated = migrate(parsed);
    if (migrated) {
      await persist(migrated);
      return migrated;
    }
    console.warn("[db] unknown schema version — reseeding mock database");
  } catch {
    // first run: no file yet
  }
  const seeded = await buildSeed();
  await persist(seeded);
  return seeded;
}

/**
 * Next.js can run route handlers, pages and server actions in separate
 * workers/processes, each with its own memory. The file is the source of
 * truth: reload whenever another worker has changed it since we last read.
 */
async function fresh(): Promise<Database> {
  if (state.data && (memoryOnly || (await fileStamp()) === state.stamp)) return state.data;
  const data = await readFromDisk();
  state.data = data;
  state.stamp = await fileStamp();
  return data;
}

/**
 * Cross-process write lock (atomic mkdir). Stale locks from a crashed worker
 * are broken after LOCK_STALE_MS so the store can't deadlock.
 */
const LOCK_STALE_MS = 10_000;
const LOCK_TIMEOUT_MS = 8_000;

async function withFileLock<T>(fn: () => Promise<T>): Promise<T> {
  if (memoryOnly) return fn();
  const lock = `${dataFile()}.lock`;
  await mkdir(path.dirname(lock), { recursive: true }).catch(() => undefined);
  const started = Date.now();
  for (let attempt = 0; ; attempt++) {
    try {
      await mkdir(lock);
      break;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "EEXIST") {
        memoryOnly = true; // read-only filesystem
        return fn();
      }
      const age = await stat(lock).then((st) => Date.now() - st.mtimeMs).catch(() => 0);
      if (age > LOCK_STALE_MS) await rm(lock, { recursive: true, force: true });
      if (Date.now() - started > LOCK_TIMEOUT_MS) throw new Error("[db] timed out waiting for the database lock");
      await new Promise((r) => setTimeout(r, Math.min(5 * 2 ** attempt, 100)));
    }
  }
  try {
    return await fn();
  } finally {
    await rm(lock, { recursive: true, force: true });
  }
}

/** Current snapshot. Do not mutate the returned object — use `transact`. */
export async function db(): Promise<Database> {
  return fresh();
}

/**
 * Serialised read-modify-write: takes the in-process queue AND the
 * cross-process file lock, re-reads the latest file, applies `fn` to a copy,
 * and commits only if `fn` succeeds — so no worker can overwrite another's change.
 */
export async function transact<T>(fn: (draft: Database) => T | Promise<T>): Promise<T> {
  const run = state.queue.then(() =>
    withFileLock(async () => {
      const draft = structuredClone(await fresh());
      const result = await fn(draft);
      await persist(draft);
      state.data = draft;
      return result;
    }),
  );
  state.queue = run.catch(() => undefined);
  return run;
}

/** Test helper: drop the cache so the next read reloads/reseeds. */
export function resetStoreCache() {
  state.data = null;
  state.stamp = null;
  state.queue = Promise.resolve();
  memoryOnly = false;
}
