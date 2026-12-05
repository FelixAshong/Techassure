"use client";

import { FormEvent, useState } from "react";
import { api, ApiError } from "@/features/api";
import form from "@/components/ui/Form.module.css";

const TOPICS = ["Product enquiry", "Order support", "Swap / trade-in", "Repairs", "Other"] as const;

export function ContactForm() {
  const [state, setState] = useState<{ ok: boolean; text: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const fd = new FormData(el);
    setPending(true);
    setErrors({});
    try {
      await api("/contact", {
        json: { name: fd.get("name"), phone: fd.get("phone"), email: fd.get("email"), topic: fd.get("topic"), message: fd.get("message") },
      });
      setState({ ok: true, text: "Message sent — we'll get back to you during opening hours." });
      el.reset();
    } catch (err) {
      if (err instanceof ApiError && Array.isArray(err.details)) {
        setErrors(Object.fromEntries((err.details as { path: string; message: string }[]).map((d) => [d.path, d.message])));
      }
      setState({ ok: false, text: (err as Error).message });
    } finally {
      setPending(false);
    }
  }
  const fe = (k: string) => errors[k] && <span className={form.error}>{errors[k]}</span>;

  return (
    <form method="post" onSubmit={onSubmit} className={form.card} style={{ display: "grid", gap: 14 }} noValidate>
      <div className={form.row}>
        <label className={form.field}>
          <span className={form.label}>Name</span>
          <input className={form.input} name="name" required autoComplete="name" />
          {fe("name")}
        </label>
        <label className={form.field}>
          <span className={form.label}>Phone / WhatsApp</span>
          <input className={form.input} name="phone" type="tel" autoComplete="tel" />
          {fe("phone")}
        </label>
      </div>
      <div className={form.row}>
        <label className={form.field}>
          <span className={form.label}>Email (optional)</span>
          <input className={form.input} name="email" type="email" autoComplete="email" />
          {fe("email")}
        </label>
        <label className={form.field}>
          <span className={form.label}>Topic</span>
          <select className={form.select} name="topic" defaultValue={TOPICS[0]}>
            {TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      <label className={form.field}>
        <span className={form.label}>Message</span>
        <textarea className={form.textarea} name="message" required minLength={10} maxLength={2000} rows={5} />
        {fe("message")}
      </label>
      {state && <p className={state.ok ? form.success : form.alert} role="status">{state.text}</p>}
      <button className="btn btn-primary" disabled={pending} style={{ justifySelf: "start" }}>
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
