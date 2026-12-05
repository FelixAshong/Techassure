import "server-only";
import type { z } from "zod";
import type { contactInput } from "@/lib/schemas";
import type { ContactMessage, PublicUser } from "@/lib/types";
import { audit, newId, nowIso } from "@/server/db/ids";
import { db, transact } from "@/server/db/store";
import { notFound } from "@/server/errors";

export async function createMessage(input: z.infer<typeof contactInput>): Promise<ContactMessage> {
  return transact((draft) => {
    const msg: ContactMessage = { id: newId(), ...input, status: "new", createdAt: nowIso() };
    draft.messages.unshift(msg);
    return msg;
  });
}

export async function listMessages() {
  const { messages, outbox } = await db();
  return { messages, outbox };
}

export async function setMessageStatus(id: string, status: ContactMessage["status"], actor: PublicUser) {
  await transact((draft) => {
    const m = draft.messages.find((x) => x.id === id);
    if (!m) throw notFound("Message");
    m.status = status;
    audit(draft, { actor: actor.email, action: `message.${status}`, entity: "message", entityId: id });
  });
}
