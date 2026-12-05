"use client";

import { FormEvent, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LayoutDashboard, LogOut, Package, User } from "lucide-react";
import { useSession } from "@/features/auth/session";
import { useHydrated } from "@/features/hydration";
import { toast } from "@/features/toast/store";
import styles from "./SignInPopup.module.css";

type PanelPos = {
  top: number;
  right: number;
};

/** `stacked` puts a small "Account" label under the icon (header logo row). */
export function SignInPopup({ stacked = false }: { stacked?: boolean }) {
  const [open, setOpen] = useState(false);
  const mounted = useHydrated();
  const router = useRouter();
  const { user, load, login, logout } = useSession();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [pos, setPos] = useState<PanelPos>({ top: 0, right: 16 });
  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void load();
  }, [load]);

  async function onLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fd = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const u = await login(String(fd.get("email")), String(fd.get("password")));
      close();
      toast({ title: `Welcome back, ${u.name.split(" ")[0]}`, tone: "success" });
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPending(false);
    }
  }

  async function onLogout() {
    await logout();
    close();
    toast({ title: "Signed out", tone: "info" });
    router.push("/");
    router.refresh();
  }

  useLayoutEffect(() => {
    if (!open) return;

    function updatePosition() {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const panelHeight = panelRef.current?.offsetHeight ?? 420;
      const gap = 12;
      const preferredTop = rect.bottom + gap;
      const maxTop = window.innerHeight - panelHeight - 16;
      const top = Math.max(16, Math.min(preferredTop, maxTop));

      setPos({
        top,
        right: Math.max(16, window.innerWidth - rect.right),
      });
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    emailRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        panelRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  function close() {
    setOpen(false);
  }

  const popup =
    open && mounted
      ? createPortal(
          <>
            <div className={styles.backdrop} aria-hidden onClick={close} />
            <div
              ref={panelRef}
              className={styles.panel}
              id={panelId}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${panelId}-title`}
              style={{ top: pos.top, right: pos.right }}
            >
{user ? (
              <>
              <div className={styles.formBlock}>
                <h2 className={styles.title} id={`${panelId}-title`}>
                  Hi, {user?.name.split(" ")[0]}
                </h2>
                <nav style={{ display: "grid", gap: 12 }}>
                  <Link href="/account" onClick={close} className={styles.create}>
                    <Package size={18} /> My orders
                  </Link>
                  {user && user.role !== "customer" && (
                    <Link href="/admin" onClick={close} className={styles.create}>
                      <LayoutDashboard size={18} /> Admin portal
                    </Link>
                  )}
                  <button type="button" onClick={onLogout} className={styles.login}>
                    Sign out <LogOut size={18} aria-hidden />
                  </button>
                </nav>
              </div>
              </>
            ) : (
              <>
              <form method="post"
                className={styles.formBlock}
                onSubmit={onLogin}
              >
                <h2 className={styles.title} id={`${panelId}-title`}>
                  Sign in to your account
                </h2>

                <div className={styles.fields}>
                  <label className={styles.field}>
                    <span className={styles.label}>Email Address</span>
                    <input
                      ref={emailRef}
                      className={styles.input}
                      type="email"
                      name="email"
                      autoComplete="email"
                      required
                    />
                  </label>

                  <div className={styles.field}>
                    <div className={styles.labelRow}>
                      <label className={styles.label} htmlFor={`${panelId}-password`}>
                        Password
                      </label>
                      <Link href="/forgot-password" className={styles.forgot} onClick={close}>
                        Forgot password?
                      </Link>
                    </div>
                    <div className={styles.inputWrap}>
                      <input
                        id={`${panelId}-password`}
                        className={`${styles.input} ${styles.inputWithIcon}`}
                        type={showPassword ? "text" : "password"}
                        name="password"
                        autoComplete="current-password"
                        required
                      />
                      <button
                        type="button"
                        className={styles.eye}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword((value) => !value)}
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                  </div>
                </div>

                {error && (
                  <p role="alert" style={{ color: "var(--danger-500)", fontSize: 13 }}>
                    {error}
                  </p>
                )}
                <button type="submit" className={styles.login} disabled={pending}>
                  {pending ? "Signing in…" : "Login"}
                  <ArrowRight size={20} aria-hidden />
                </button>
              </form>

              <div className={styles.createBlock}>
                <div className={styles.divider}>
                  <span>Don&apos;t have account</span>
                </div>
                <Link href="/register" className={styles.create} onClick={close}>
                  Create account
                </Link>
              </div>
              </>
            )}
            </div>
          </>,
          document.body,
        )
      : null;

  return (
    <div className={styles.wrap}>
      <button
        ref={triggerRef}
        type="button"
        className={`${styles.trigger} ${stacked ? styles.stacked : ""} ${open ? styles.triggerOpen : ""}`}
        aria-label={user ? `Account: ${user.name}` : "Sign in"}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <User size={stacked ? 22 : 26} strokeWidth={stacked ? 1.8 : 1.6} aria-hidden />
        {stacked && <span className={styles.stackLabel}>{mounted && user ? `Hi, ${user.name.split(" ")[0]}` : "Account"}</span>}
        {!stacked && (
          <span className={styles.triggerLabel}>
            {mounted && user ? `Hi, ${user.name.split(" ")[0]}` : "Sign In"}
            <small>My account</small>
          </span>
        )}
      </button>
      {popup}
    </div>
  );
}
