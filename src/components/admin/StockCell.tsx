"use client";

import { useState, useTransition } from "react";
import { setStock } from "@/app/admin/actions";
import s from "./admin.module.css";

export function StockCell({ productId, variantId, stock }: { productId: string; variantId: string; stock: number }) {
  const [value, setValue] = useState(String(stock));
  const [saved, setSaved] = useState(stock);
  const [state, setState] = useState<"idle" | "ok" | "err">("idle");
  const [pending, start] = useTransition();
  const dirty = Number(value) !== saved;

  return (
    <form method="post"
      className={s.cellFlex}
      style={{ justifyContent: "flex-end", gap: 6 }}
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await setStock(productId, variantId, Number(value));
          setState(r.ok ? "ok" : "err");
          if (r.ok) setSaved(Number(value));
        });
      }}
    >
      <input
        className={`${s.input} ${s.inputSm}`}
        inputMode="numeric"
        aria-label="Stock"
        value={value}
        onChange={(e) => {
          setValue(e.target.value.replace(/\D/g, ""));
          setState("idle");
        }}
      />
      <button className={`${s.btn} ${s.btnSm}`} disabled={!dirty || pending}>
        {pending ? "…" : "Save"}
      </button>
      <span className={s.small} aria-live="polite" style={{ width: 14 }}>
        {state === "ok" ? "✓" : state === "err" ? "!" : ""}
      </span>
    </form>
  );
}
