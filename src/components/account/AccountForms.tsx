"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/features/api";
import form from "@/components/ui/Form.module.css";

function useSubmit() {
  const [state, setState] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, setPending] = useState(false);
  async function run(fn: () => Promise<unknown>, success: string) {
    setPending(true);
    try {
      await fn();
      setState({ ok: true, text: success });
      return true;
    } catch (err) {
      setState({ ok: false, text: err instanceof ApiError ? err.message : "Something went wrong" });
      return false;
    } finally {
      setPending(false);
    }
  }
  return { state, pending, run };
}

export function ProfileForm({ name, phone, email }: { name: string; phone?: string; email: string }) {
  const router = useRouter();
  const { state, pending, run } = useSubmit();
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (await run(() => api("/account/profile", { method: "PATCH", json: { name: fd.get("name"), phone: fd.get("phone") } }), "Profile saved")) {
      router.refresh();
    }
  }
  return (
    <form method="post" onSubmit={onSubmit} style={{ display: "grid", gap: 14 }}>
      <label className={form.field}>
        <span className={form.label}>Email</span>
        <input className={form.input} value={email} disabled readOnly />
      </label>
      <div className={form.row}>
        <label className={form.field}>
          <span className={form.label}>Full name</span>
          <input className={form.input} name="name" defaultValue={name} required autoComplete="name" />
        </label>
        <label className={form.field}>
          <span className={form.label}>Phone</span>
          <input className={form.input} name="phone" type="tel" defaultValue={phone} autoComplete="tel" />
        </label>
      </div>
      {state && <p className={state.ok ? form.success : form.alert} role="status">{state.text}</p>}
      <button className="btn btn-primary" disabled={pending} style={{ justifySelf: "start" }}>Save profile</button>
    </form>
  );
}

export function PasswordForm() {
  const { state, pending, run } = useSubmit();
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const fd = new FormData(el);
    if (await run(() => api("/account/password", { json: { current: fd.get("current"), next: fd.get("next") } }), "Password changed")) el.reset();
  }
  return (
    <form method="post" onSubmit={onSubmit} style={{ display: "grid", gap: 14 }}>
      <div className={form.row}>
        <label className={form.field}>
          <span className={form.label}>Current password</span>
          <input className={form.input} name="current" type="password" required autoComplete="current-password" />
        </label>
        <label className={form.field}>
          <span className={form.label}>New password</span>
          <input className={form.input} name="next" type="password" required minLength={8} autoComplete="new-password" />
        </label>
      </div>
      {state && <p className={state.ok ? form.success : form.alert} role="status">{state.text}</p>}
      <button className="btn btn-soft" disabled={pending} style={{ justifySelf: "start" }}>Change password</button>
    </form>
  );
}
