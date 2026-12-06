"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Printer } from "lucide-react";
import { changeOrderStatus, changePaymentStatus } from "@/app/admin/actions";
import { ORDER_STATUS_LABEL, type OrderStatus, type PaymentStatus } from "@/lib/types";
import s from "./admin.module.css";

/** `riderFee` is set for online delivery orders: the fee offered when marking them out for delivery. */
type Props = { orderId: string; next: OrderStatus[]; payment: PaymentStatus; reference?: string; riderFee?: number };

export function OrderActions({ orderId, next, payment, reference, riderFee }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [note, setNote] = useState("");
  const [fee, setFee] = useState(riderFee === undefined ? "" : String(riderFee));
  const askFee = riderFee !== undefined && next.includes("out_for_delivery");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const run = (fn: () => Promise<{ ok: boolean; message?: string }>) =>
    start(async () => {
      const r = await fn();
      setMsg({ ok: r.ok, text: r.message ?? (r.ok ? "Saved" : "Failed") });
      if (r.ok) {
        setNote("");
        router.refresh();
      }
    });

  return (
    <div className={s.grid}>
      <section className={s.card}>
        <div className={s.cardHead}>
          <h2>Update status</h2>
        </div>
        {next.length === 0 ? (
          <p className={s.muted}>This order is closed.</p>
        ) : (
          <div className={s.grid}>
            <label className={s.field}>
              <span className={s.label}>Note for the timeline (optional)</span>
              <input className={s.input} value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="e.g. Rider Kofi dispatched 2pm" />
            </label>
            {askFee && (
              <label className={s.field}>
                <span className={s.label}>Delivery fee the customer pays our rider (GH₵)</span>
                <input className={s.input} value={fee} onChange={(e) => setFee(e.target.value)} inputMode="decimal" required />
                <span className={`${s.muted} ${s.small}`}>Sent by SMS, WhatsApp and email when you mark it out for delivery, and shown on their tracking page.</span>
              </label>
            )}
            <div className={s.actions}>
              {next.map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={pending}
                  className={`${s.btn} ${st === "cancelled" ? s.btnDanger : s.btnPrimary}`}
                  onClick={() => {
                    if (st === "cancelled" && !confirm("Cancel this order? Stock will be released and paid orders marked refunded.")) return;
                    run(() =>
                      changeOrderStatus(orderId, {
                        status: st,
                        note: note || undefined,
                        riderFee: askFee && st === "out_for_delivery" && fee.trim() !== "" ? fee : undefined,
                      }),
                    );
                  }}
                >
                  {st === "cancelled" ? "Cancel order" : `Mark ${ORDER_STATUS_LABEL[st].toLowerCase()}`}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className={s.card}>
        <div className={s.cardHead}>
          <h2>Payment</h2>
        </div>
        <form method="post"
          className={s.grid}
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            run(() => changePaymentStatus(orderId, { status: fd.get("status"), reference: fd.get("reference") || undefined }));
          }}
        >
          <div className={s.formGrid}>
            <label className={s.field}>
              <span className={s.label}>Status</span>
              <select className={s.select} name="status" defaultValue={payment}>
                {["pending", "paid", "failed", "refunded"].map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
            <label className={s.field}>
              <span className={s.label}>Reference</span>
              <input className={s.input} name="reference" defaultValue={reference} placeholder="MoMo / bank ref" />
            </label>
          </div>
          <button className={s.btn} disabled={pending}>Save payment</button>
        </form>
      </section>

      {msg && <p className={msg.ok ? s.notice : s.alert} role="status">{msg.text}</p>}

      <button type="button" className={`${s.btn} ${s.noPrint}`} onClick={() => window.print()}>
        <Printer size={16} /> Print invoice
      </button>
    </div>
  );
}
