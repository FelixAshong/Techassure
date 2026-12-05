"use client";

import { FormEvent, useState } from "react";
import { Search } from "lucide-react";
import { api, ApiError } from "@/features/api";
import form from "@/components/ui/Form.module.css";
import { TrackOrderDetails, type OrderTrackingView } from "./TrackOrderDetails";

export function TrackOrderPage({ initialNumber }: { initialNumber: string }) {
  const [order, setOrder] = useState<OrderTrackingView | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setPending(true);
    setError("");
    try {
      setOrder(
        await api<OrderTrackingView>("/orders/track", {
          json: { number: String(fd.get("number")), phone: String(fd.get("phone")) },
        }),
      );
    } catch (err) {
      setOrder(null);
      setError(
        err instanceof ApiError && err.status === 404
          ? "We couldn't find an order with that number and phone. Check both and try again."
          : (err as Error).message,
      );
    } finally {
      setPending(false);
    }
  }

  if (order) {
    return (
      <>
        <TrackOrderDetails order={order} />
        <div className="container" style={{ paddingBottom: 48 }}>
          <button type="button" className="btn btn-soft" onClick={() => setOrder(null)}>
            Track another order
          </button>
        </div>
      </>
    );
  }

  return (
    <section className="container section" style={{ maxWidth: 760 }}>
      <div className={form.card}>
        <h1 className="section-title">Track your order</h1>
        <p style={{ color: "var(--text-muted)", margin: "8px 0 24px" }}>
          Enter the order number from your confirmation (e.g. TA-100231) and the phone number you used at checkout.
        </p>
        <form method="post" onSubmit={onSubmit} style={{ display: "grid", gap: 16 }}>
          <div className={form.row}>
            <label className={form.field}>
              <span className={form.label}>Order number</span>
              <input className={form.input} name="number" defaultValue={initialNumber} required placeholder="TA-100231" autoComplete="off" />
            </label>
            <label className={form.field}>
              <span className={form.label}>Phone number</span>
              <input className={form.input} name="phone" type="tel" required placeholder="024 123 4567" autoComplete="tel" />
            </label>
          </div>
          {error && <p className={form.alert} role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={pending} style={{ justifySelf: "start" }}>
            <Search size={18} /> {pending ? "Looking up…" : "Track order"}
          </button>
        </form>
      </div>
    </section>
  );
}
