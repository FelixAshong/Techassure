"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveSettings } from "@/app/admin/actions";
import { GHANA_REGIONS } from "@/lib/store-info";
import type { StoreSettings } from "@/lib/types";
import s from "./admin.module.css";

export function SettingsForm({ settings, canEdit }: { settings: StoreSettings; canEdit: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const regions = ["default", ...Object.keys(GHANA_REGIONS)];

  return (
    <form method="post"
      className={s.grid}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const fees: Record<string, string> = {};
        for (const r of regions) {
          const v = String(fd.get(`fee:${r}`) ?? "").trim();
          if (v !== "") fees[r] = v;
        }
        start(async () => {
          const r = await saveSettings({
            delivery: { pickupFee: fd.get("pickupFee"), freeThreshold: fd.get("freeThreshold"), fees },
            announcement: {
              enabled: fd.get("enabled") === "on",
              title: fd.get("title"),
              highlight: fd.get("highlight"),
              text: fd.get("text"),
              ctaLabel: fd.get("ctaLabel"),
              href: fd.get("href"),
            },
          });
          setErrors(r.errors ?? {});
          setMsg({ ok: r.ok, text: r.message ?? "" });
          if (r.ok) router.refresh();
        });
      }}
    >
      <fieldset disabled={!canEdit || pending} style={{ border: 0, display: "grid", gap: 16 }}>
        <section className={s.card}>
          <div className={s.cardHead}>
            <h2>Delivery pricing (GH₵)</h2>
          </div>
          <div className={s.formGrid}>
            <label className={s.field}>
              <span className={s.label}>Store pickup fee</span>
              <input className={s.input} name="pickupFee" inputMode="decimal" defaultValue={settings.delivery.pickupFee} />
            </label>
            <label className={s.field}>
              <span className={s.label}>Free Accra delivery over</span>
              <input className={s.input} name="freeThreshold" inputMode="decimal" defaultValue={settings.delivery.freeThreshold} />
            </label>
          </div>
          <p className={`${s.muted} ${s.small}`} style={{ margin: "12px 0" }}>
            Fee per region. Leave blank to use the default fee.
          </p>
          <div className={s.formGrid}>
            {regions.map((r) => (
              <label key={r} className={s.field}>
                <span className={s.label}>{r === "default" ? "Default (all other regions)" : r}</span>
                <input className={s.input} name={`fee:${r}`} inputMode="decimal" defaultValue={settings.delivery.fees[r]} required={r === "default"} />
              </label>
            ))}
          </div>
          {errors["delivery.fees"] && <span className={s.error}>{errors["delivery.fees"]}</span>}
        </section>

        <section className={s.card}>
          <div className={s.cardHead}>
            <h2>Home page promo card</h2>
            <label className={s.check}>
              <input type="checkbox" name="enabled" defaultChecked={settings.announcement.enabled} /> Show on home page
            </label>
          </div>
          <div className={s.formGrid}>
            <label className={s.field}>
              <span className={s.label}>Title</span>
              <input className={s.input} name="title" defaultValue={settings.announcement.title} maxLength={24} />
            </label>
            <label className={s.field}>
              <span className={s.label}>Highlight</span>
              <input className={s.input} name="highlight" defaultValue={settings.announcement.highlight} maxLength={30} />
            </label>
            <label className={s.field}>
              <span className={s.label}>Message</span>
              <input className={s.input} name="text" defaultValue={settings.announcement.text} maxLength={60} />
            </label>
            <label className={s.field}>
              <span className={s.label}>Button label</span>
              <input className={s.input} name="ctaLabel" defaultValue={settings.announcement.ctaLabel} maxLength={24} />
            </label>
            <label className={s.field}>
              <span className={s.label}>Button link</span>
              <input className={s.input} name="href" defaultValue={settings.announcement.href} />
              {errors["announcement.href"] && <span className={s.error}>{errors["announcement.href"]}</span>}
            </label>
          </div>
        </section>
      </fieldset>
      {msg && <p className={msg.ok ? s.notice : s.alert} role="status">{msg.text}</p>}
      {canEdit ? (
        <button className={`${s.btn} ${s.btnPrimary}`} disabled={pending} style={{ justifySelf: "start" }}>
          {pending ? "Saving…" : "Save settings"}
        </button>
      ) : (
        <p className={s.muted}>Only administrators can change settings.</p>
      )}
    </form>
  );
}
