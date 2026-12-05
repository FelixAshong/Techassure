import "server-only";
import type { z } from "zod";
import type { settingsInput } from "@/lib/schemas";
import type { PublicUser, StoreSettings } from "@/lib/types";
import { audit } from "@/server/db/ids";
import { db, transact } from "@/server/db/store";

export async function getSettings(): Promise<StoreSettings> {
  return (await db()).settings;
}

export async function updateSettings(input: z.infer<typeof settingsInput>, actor: PublicUser): Promise<StoreSettings> {
  return transact((draft) => {
    draft.settings = input;
    audit(draft, { actor: actor.email, action: "settings.update", entity: "settings", entityId: "store" });
    return draft.settings;
  });
}
