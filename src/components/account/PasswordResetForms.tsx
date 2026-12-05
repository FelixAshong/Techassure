"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/features/api";
import form from "@/components/ui/Form.module.css";

function Shell({ title, lead, children }: { title: string; lead: string; children: React.ReactNode }) {
  return (
    <section className="container section" style={{ maxWidth: 520 }}>
      <div className={form.card} style={{ display: "grid", gap: 16 }}>
        <div>
          <h1 className="section-title">{title}</h1>
          <p style={{ color: "var(--text-muted)", marginTop: 8 }}>{lead}</p>
        </div>
        {children}
      </div>
    </section>
  );
}

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    try {
      await api("/auth/forgot", { json: { email: new FormData(e.currentTarget).get("email") } });
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <Shell title="Forgot your password?" lead="Enter your account email and we'll send you a link to set a new one.">
      {sent ? (
        <p className={form.success} role="status">
          If an account exists for that email, a reset link is on its way. It expires in 30 minutes.
        </p>
      ) : (
        <form method="post" onSubmit={onSubmit} style={{ display: "grid", gap: 14 }}>
          <label className={form.field}>
            <span className={form.label}>Email</span>
            <input className={form.input} name="email" type="email" required autoComplete="email" />
          </label>
          {error && <p className={form.alert} role="alert">{error}</p>}
          <button className="btn btn-primary" disabled={pending}>{pending ? "Sending…" : "Send reset link"}</button>
        </form>
      )}
      <Link href="/login">Back to sign in</Link>
    </Shell>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (fd.get("password") !== fd.get("confirm")) {
      setError("The passwords don't match");
      return;
    }
    setPending(true);
    setError("");
    try {
      await api("/auth/reset", { json: { token, password: fd.get("password") } });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setPending(false);
    }
  }

  if (!token) {
    return (
      <Shell title="Reset link missing" lead="Open the link from your email, or request a new one.">
        <Link href="/forgot-password" className="btn btn-primary">Request a new link</Link>
      </Shell>
    );
  }

  return (
    <Shell title="Set a new password" lead="Use at least 8 characters with a letter and a number.">
      {done ? (
        <>
          <p className={form.success} role="status">Password updated. You can now sign in.</p>
          <Link href="/login" className="btn btn-primary">Sign in</Link>
        </>
      ) : (
        <form method="post" onSubmit={onSubmit} style={{ display: "grid", gap: 14 }}>
          <label className={form.field}>
            <span className={form.label}>New password</span>
            <input className={form.input} name="password" type="password" required minLength={8} autoComplete="new-password" />
          </label>
          <label className={form.field}>
            <span className={form.label}>Confirm password</span>
            <input className={form.input} name="confirm" type="password" required minLength={8} autoComplete="new-password" />
          </label>
          {error && <p className={form.alert} role="alert">{error}</p>}
          <button className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : "Update password"}</button>
        </form>
      )}
    </Shell>
  );
}
