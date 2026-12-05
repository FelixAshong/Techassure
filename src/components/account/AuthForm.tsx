"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/features/auth/session";
import { ApiError } from "@/features/api";
import form from "@/components/ui/Form.module.css";

/** Only allow same-site relative redirects after login (no open redirects). */
const safeNext = (next?: string) => (next && next.startsWith("/") && !next.startsWith("//") ? next : "/account");

export function AuthForm({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const router = useRouter();
  const { login, register } = useSession();
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const v = (k: string) => String(fd.get(k) ?? "").trim();
    setPending(true);
    setError("");
    setFieldErrors({});
    try {
      if (mode === "login") await login(v("email"), String(fd.get("password")));
      else
        await register({
          name: v("name"),
          email: v("email"),
          phone: v("phone") || undefined,
          password: String(fd.get("password")),
        });
      router.replace(safeNext(next));
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && Array.isArray(err.details)) {
        setFieldErrors(Object.fromEntries((err.details as { path: string; message: string }[]).map((d) => [d.path, d.message])));
      }
      setError((err as Error).message);
      setPending(false);
    }
  }

  const fe = (k: string) => fieldErrors[k] && <span className={form.error}>{fieldErrors[k]}</span>;

  return (
    <section className="container section" style={{ maxWidth: 520 }}>
      <div className={form.card}>
        <h1 className="section-title">{mode === "login" ? "Sign in" : "Create your account"}</h1>
        <p style={{ color: "var(--text-muted)", margin: "8px 0 24px" }}>
          {mode === "login"
            ? "Track orders and check out faster."
            : "Save your details, track orders and get swap quotes faster."}
        </p>
        <form method="post" onSubmit={onSubmit} style={{ display: "grid", gap: 16 }} noValidate>
          {mode === "register" && (
            <>
              <label className={form.field}>
                <span className={form.label}>Full name</span>
                <input className={form.input} name="name" required autoComplete="name" />
                {fe("name")}
              </label>
              <label className={form.field}>
                <span className={form.label}>Phone (optional)</span>
                <input className={form.input} name="phone" type="tel" autoComplete="tel" placeholder="024 123 4567" />
                {fe("phone")}
              </label>
            </>
          )}
          <label className={form.field}>
            <span className={form.label}>Email</span>
            <input className={form.input} name="email" type="email" required autoComplete="email" />
            {fe("email")}
          </label>
          <label className={form.field}>
            <span className={form.label}>Password</span>
            <input
              className={form.input}
              name="password"
              type="password"
              required
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={mode === "register" ? 8 : undefined}
            />
            {mode === "register" && <span className={form.hint}>At least 8 characters with a letter and a number.</span>}
            {mode === "login" && (
              <Link href="/forgot-password" className={form.hint} style={{ justifySelf: "end" }}>
                Forgot password?
              </Link>
            )}
            {fe("password")}
          </label>
          {error && !Object.keys(fieldErrors).length && <p className={form.alert} role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>
        <p style={{ marginTop: 20, fontSize: 14 }}>
          {mode === "login" ? (
            <>
              New here? <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Create an account</Link>
            </>
          ) : (
            <>
              Already have an account? <Link href="/login">Sign in</Link>
            </>
          )}
        </p>
      </div>
    </section>
  );
}
