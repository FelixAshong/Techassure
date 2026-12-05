"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { flipCoupon, saveCoupon } from "@/app/admin/actions";
import type { Coupon } from "@/lib/types";
import s from "./admin.module.css";
import { Badge } from "./ui";

export function CouponPanel({ coupons, canEdit }: { coupons: Coupon[]; canEdit: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");

  return (
    <div className={s.grid}>
      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>Code</th>
              <th>Discount</th>
              <th>Min. spend</th>
              <th className={s.num}>Used</th>
              <th>Expires</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => {
              const expired = c.expiresAt && new Date(c.expiresAt) < new Date();
              return (
                <tr key={c.code}>
                  <td>
                    <strong>{c.code}</strong>
                    <div className={`${s.muted} ${s.small}`}>{c.description}</div>
                  </td>
                  <td>{c.type === "percent" ? `${c.value}%` : `GH₵${c.value}`}</td>
                  <td>GH₵{c.minSubtotal}</td>
                  <td className={s.num}>
                    {c.usageCount}
                    {c.usageLimit ? ` / ${c.usageLimit}` : ""}
                  </td>
                  <td className={s.small}>{c.expiresAt ? c.expiresAt.slice(0, 10) : "—"}</td>
                  <td>
                    <button
                      type="button"
                      disabled={!canEdit || pending}
                      onClick={() => start(async () => { await flipCoupon(c.code); router.refresh(); })}
                      style={{ background: "none", border: 0, cursor: canEdit ? "pointer" : "default" }}
                      title={canEdit ? "Toggle" : undefined}
                    >
                      {expired ? <Badge tone="neutral">Expired</Badge> : c.active ? <Badge tone="good">Active</Badge> : <Badge tone="warn">Paused</Badge>}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {canEdit && (
        <form method="post"
          className={s.grid}
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fd = new FormData(form);
            start(async () => {
              const r = await saveCoupon({
                code: fd.get("code"),
                description: fd.get("description"),
                type: fd.get("type"),
                value: fd.get("value"),
                minSubtotal: fd.get("minSubtotal") || 0,
                active: true,
                expiresAt: fd.get("expiresAt") ? new Date(String(fd.get("expiresAt"))).toISOString() : undefined,
                usageLimit: fd.get("usageLimit") || undefined,
              });
              setErrors(r.errors ?? {});
              setMsg(r.message ?? "");
              if (r.ok) {
                form.reset();
                router.refresh();
              }
            });
          }}
        >
          <h3 style={{ fontSize: 14 }}>Create or update a code</h3>
          <div className={s.formGrid}>
            <label className={s.field}>
              <span className={s.label}>Code</span>
              <input className={s.input} name="code" required placeholder="EASTER15" />
              {errors.code && <span className={s.error}>{errors.code}</span>}
            </label>
            <label className={s.field}>
              <span className={s.label}>Type</span>
              <select className={s.select} name="type">
                <option value="percent">Percent off</option>
                <option value="fixed">Fixed GH₵ off</option>
              </select>
            </label>
            <label className={s.field}>
              <span className={s.label}>Value</span>
              <input className={s.input} name="value" required inputMode="decimal" />
              {errors.value && <span className={s.error}>{errors.value}</span>}
            </label>
            <label className={s.field}>
              <span className={s.label}>Min. spend GH₵</span>
              <input className={s.input} name="minSubtotal" inputMode="decimal" placeholder="0" />
            </label>
            <label className={s.field}>
              <span className={s.label}>Expires</span>
              <input className={s.input} name="expiresAt" type="date" />
            </label>
            <label className={s.field}>
              <span className={s.label}>Usage limit</span>
              <input className={s.input} name="usageLimit" inputMode="numeric" placeholder="∞" />
            </label>
          </div>
          <label className={s.field}>
            <span className={s.label}>Description</span>
            <input className={s.input} name="description" placeholder="Shown to shoppers when applied" />
          </label>
          <div className={s.actions}>
            <button className={`${s.btn} ${s.btnPrimary}`} disabled={pending}>Save code</button>
            <span className={s.small}>{msg}</span>
          </div>
        </form>
      )}
    </div>
  );
}
