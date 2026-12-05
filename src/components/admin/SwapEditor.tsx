"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveSwap } from "@/app/admin/actions";
import { SWAP_STATUSES, type SwapRequest } from "@/lib/types";
import s from "./admin.module.css";

export function SwapEditor({ swap }: { swap: SwapRequest }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  return (
    <form method="post"
      className={s.grid}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        start(async () => {
          const r = await saveSwap(swap.id, {
            status: fd.get("status"),
            quote: fd.get("quote") || undefined,
            staffNotes: fd.get("staffNotes"),
          });
          setMsg(r.ok ? "Saved" : (r.message ?? "Failed"));
          if (r.ok) router.refresh();
        });
      }}
    >
      <div className={s.formGrid}>
        <select className={s.select} name="status" defaultValue={swap.status} aria-label="Status">
          {SWAP_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <input className={s.input} name="quote" inputMode="numeric" defaultValue={swap.quote} placeholder="Quote GH₵" aria-label="Quote" />
      </div>
      <input className={s.input} name="staffNotes" defaultValue={swap.staffNotes} placeholder="Inspection notes" aria-label="Staff notes" />
      <div className={s.actions}>
        <button className={`${s.btn} ${s.btnSm} ${s.btnPrimary}`} disabled={pending}>
          Save
        </button>
        <span className={s.small}>{msg}</span>
      </div>
    </form>
  );
}
