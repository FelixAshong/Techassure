import "server-only";
import type { SwapInput } from "@/lib/schemas";
import { estimateTradeIn } from "@/lib/trade-in";
import type { PublicUser, SwapRequest, SwapStatus } from "@/lib/types";
import { audit, newId, nextNumber, nowIso } from "@/server/db/ids";
import { db, transact } from "@/server/db/store";
import { notFound } from "@/server/errors";
import { notify } from "./notify";

export async function createSwapRequest(input: SwapInput, userId?: string): Promise<SwapRequest> {
  // Unknown models get a zero range: staff quote them manually.
  const estimate = estimateTradeIn(input.device) ?? { min: 0, max: 0 };
  return transact((draft) => {
    const now = nowIso();
    const swap: SwapRequest = {
      id: newId(),
      number: nextNumber(draft, "swap"),
      userId,
      type: input.type,
      customer: input.customer,
      device: input.device,
      targetProductId: input.targetProductId,
      estimate,
      status: "submitted",
      createdAt: now,
      updatedAt: now,
    };
    draft.swaps.unshift(swap);
    notify.swapReceived(draft, swap);
    return swap;
  });
}

export async function listSwaps(status?: SwapStatus): Promise<SwapRequest[]> {
  return (await db()).swaps.filter((s) => !status || s.status === status);
}

export async function getSwap(id: string): Promise<SwapRequest | undefined> {
  return (await db()).swaps.find((s) => s.id === id);
}

export async function updateSwap(
  id: string,
  patch: { status: SwapStatus; quote?: number; staffNotes?: string },
  actor: PublicUser,
): Promise<SwapRequest> {
  return transact((draft) => {
    const swap = draft.swaps.find((s) => s.id === id);
    if (!swap) throw notFound("Swap request");
    const newlyQuoted = patch.status === "quoted" && (swap.status !== "quoted" || patch.quote !== swap.quote);
    swap.status = patch.status;
    if (patch.quote !== undefined) swap.quote = patch.quote;
    if (newlyQuoted && swap.quote) notify.swapQuoted(draft, swap);
    if (patch.staffNotes !== undefined) swap.staffNotes = patch.staffNotes;
    swap.updatedAt = nowIso();
    audit(draft, {
      actor: actor.email,
      action: "swap.update",
      entity: "swap",
      entityId: swap.number,
      detail: `${patch.status}${patch.quote ? ` · GH₵${patch.quote}` : ""}`,
    });
    return swap;
  });
}

export async function swapsForUser(userId: string, phone?: string): Promise<SwapRequest[]> {
  const norm = (p: string) => p.replace(/^\+233/, "0");
  return (await db()).swaps.filter((s) => s.userId === userId || (phone && norm(s.customer.phone) === norm(phone)));
}
