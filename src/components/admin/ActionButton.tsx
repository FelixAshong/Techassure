"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import s from "./admin.module.css";

/** Runs a server action on click, shows its error inline, refreshes on success. */
export function ActionButton({
  action,
  children,
  tone,
  confirmText,
}: {
  action: () => Promise<{ ok: boolean; message?: string }>;
  children: React.ReactNode;
  tone?: "primary" | "danger";
  confirmText?: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <span style={{ display: "inline-grid", gap: 4 }}>
      <button
        type="button"
        disabled={pending}
        className={`${s.btn} ${s.btnSm} ${tone === "primary" ? s.btnPrimary : tone === "danger" ? s.btnDanger : ""}`}
        onClick={() => {
          if (confirmText && !confirm(confirmText)) return;
          start(async () => {
            const r = await action();
            setError(r.ok ? "" : (r.message ?? "Failed"));
            if (r.ok) router.refresh();
          });
        }}
      >
        {pending ? "…" : children}
      </button>
      {error && <span className={s.error}>{error}</span>}
    </span>
  );
}
