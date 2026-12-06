import "server-only";
import { formatGHS } from "@/lib/money";
import { STORE, branchFor } from "@/lib/store-info";
import { ORDER_STATUS_LABEL, type Order, type OutboxMessage, type SwapRequest } from "@/lib/types";
import { newId, nowIso } from "@/server/db/ids";
import type { Database } from "@/server/db/store";

/**
 * Customer notifications. Today messages are written to an outbox (visible in
 * Admin → Messages) and logged; the integrations phase replaces `deliver` with
 * an SMS/WhatsApp/email provider. Call inside a transaction with the draft so
 * the message is recorded atomically with the change that caused it.
 */
function deliver(draft: Database, msg: Omit<OutboxMessage, "id" | "createdAt">) {
  const entry = { id: newId(), createdAt: nowIso(), ...msg };
  draft.outbox.unshift(entry);
  if (draft.outbox.length > 500) draft.outbox.length = 500;
  if (process.env.NODE_ENV !== "test") console.info(`[notify:${msg.channel}] → ${msg.to}: ${msg.body}`);
}

const site = () => process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const notify = {
  orderPlaced(draft: Database, o: Order) {
    deliver(draft, {
      channel: "sms",
      to: o.customer.phone,
      template: "order.placed",
      body: `techassure: Thanks ${o.customer.name.split(" ")[0]}! Order ${o.number} (${formatGHS(o.total)}) received. Track: ${site()}/track-order?order=${o.number}`,
    });
  },
  orderStatus(draft: Database, o: Order) {
    const fee = o.delivery.riderFee;
    if (o.status === "out_for_delivery" && fee !== undefined) {
      // The rider fee isn't in the order total, so tell the customer on every channel we have.
      const text = `Order ${o.number} is with our rider and on its way to ${o.delivery.city ?? o.delivery.region}. Delivery fee: ${fee ? formatGHS(fee) : "free"}${fee ? ", paid to the rider when it arrives" : ""}. Track: ${site()}/track-order?order=${o.number}`;
      deliver(draft, { channel: "sms", to: o.customer.phone, template: "order.out_for_delivery", body: `techassure: ${text}` });
      deliver(draft, { channel: "whatsapp", to: o.customer.phone, template: "order.out_for_delivery", body: `techassure: ${text}` });
      if (o.customer.email)
        deliver(draft, {
          channel: "email",
          to: o.customer.email,
          subject: `Your order ${o.number} is on its way`,
          template: "order.out_for_delivery",
          body: `Hi ${o.customer.name.split(" ")[0]}, ${text.charAt(0).toLowerCase()}${text.slice(1)}`,
        });
      return;
    }
    const extra =
      o.status === "ready"
        ? ` Collect at ${branchFor(o.delivery.branch).place}.`
        : o.status === "out_for_delivery"
          ? " Our rider will call you."
          : "";
    deliver(draft, {
      channel: "sms",
      to: o.customer.phone,
      template: `order.${o.status}`,
      body: `techassure: Order ${o.number} is now "${ORDER_STATUS_LABEL[o.status]}".${extra}`,
    });
  },
  swapReceived(draft: Database, s: SwapRequest) {
    deliver(draft, {
      channel: "sms",
      to: s.customer.phone,
      template: "swap.received",
      body: `techassure: We got your ${s.type} request ${s.number} for ${s.device.model}. We'll call you shortly to book a free inspection.`,
    });
  },
  swapQuoted(draft: Database, s: SwapRequest) {
    deliver(draft, {
      channel: "sms",
      to: s.customer.phone,
      template: "swap.quoted",
      body: `techassure: Our offer for your ${s.device.model} (${s.number}) is ${formatGHS(s.quote ?? 0)}. Reply or call ${STORE.phoneDisplay} to accept.`,
    });
  },
  passwordReset(draft: Database, email: string, token: string) {
    deliver(draft, {
      channel: "email",
      to: email,
      subject: "Reset your techassure password",
      template: "auth.reset",
      body: `Reset your password (valid 30 minutes): ${site()}/reset-password?token=${token}`,
    });
  },
};
