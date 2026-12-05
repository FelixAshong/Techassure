"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession } from "@/features/auth/session";
import s from "./admin.module.css";

const safeNext = (n?: string) => (n && n.startsWith("/admin") && !n.startsWith("//") ? n : "/admin");

export function AdminLoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const { login, logout } = useSession();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setPending(true);
    setError("");
    try {
      const user = await login(String(fd.get("email")), String(fd.get("password")));
      if (user.role === "customer") {
        await logout();
        setError("This account doesn't have staff access.");
        setPending(false);
        return;
      }
      router.replace(safeNext(next));
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setPending(false);
    }
  }

  return (
    <div className={s.loginWrap}>
      <form method="post" className={s.loginCard} onSubmit={onSubmit}>
        <Image src="/images/logo-wordmark.png" alt="techassure" width={160} height={38} />
        <div>
          <h1 style={{ fontSize: 20 }}>Staff sign in</h1>
          <p className={s.muted}>Orders, inventory, swaps and reports.</p>
        </div>
        <label className={s.field}>
          <span className={s.label}>Email</span>
          <input className={s.input} name="email" type="email" required autoComplete="username" />
        </label>
        <label className={s.field}>
          <span className={s.label}>Password</span>
          <input className={s.input} name="password" type="password" required autoComplete="current-password" />
        </label>
        {error && <p className={s.alert} role="alert">{error}</p>}
        <button className={`${s.btn} ${s.btnPrimary}`} disabled={pending} style={{ justifyContent: "center" }}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
