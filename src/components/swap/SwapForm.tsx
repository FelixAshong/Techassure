"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, RefreshCcw, Wallet } from "lucide-react";
import { api, ApiError } from "@/features/api";
import form from "@/components/ui/Form.module.css";
import { formatGHS } from "@/lib/money";
import { STORE } from "@/lib/store-info";
import { deviceQuestions, estimateTradeIn, GRADE_INFO, TRADE_IN_ISSUES, TRADE_IN_TABLE } from "@/lib/trade-in";
import type { DeviceGrade } from "@/lib/types";

const MODELS = Object.keys(TRADE_IN_TABLE);
const OTHER = "__other";

type Target = { slug: string; id: string; name: string; price: number } | null;

export function SwapForm({ target }: { target: Target }) {
  const [type, setType] = useState<"swap" | "sell">(target ? "swap" : "swap");
  const [model, setModel] = useState(MODELS[0]);
  const [customModel, setCustomModel] = useState("");
  const [storage, setStorage] = useState(Object.keys(TRADE_IN_TABLE[MODELS[0]])[0]);
  const [grade, setGrade] = useState<DeviceGrade>("good");
  const [battery, setBattery] = useState(88);
  const [issues, setIssues] = useState<string[]>([]);
  // Answers to the device questions (SIM, network lock, Wi-Fi / Cellular), by question key.
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ number: string; estimate: { min: number; max: number } } | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const deviceName = model === OTHER ? customModel : model;
  const questions = useMemo(() => (deviceName.trim() ? deviceQuestions(deviceName) : []), [deviceName]);
  // Only answers to this device's questions (a different model may ask different ones).
  const options = useMemo(
    () => Object.fromEntries(questions.flatMap((q) => (answers[q.key] ? [[q.key, answers[q.key]]] : []))),
    [questions, answers],
  );
  const unanswered = questions.filter((q) => !options[q.key]);
  const storages = model === OTHER ? ["64GB", "128GB", "256GB", "512GB", "1TB"] : Object.keys(TRADE_IN_TABLE[model]);
  const estimate = useMemo(
    () => (model === OTHER ? null : estimateTradeIn({ model, storage, grade, batteryHealth: battery, issues, options })),
    [model, storage, grade, battery, issues, options],
  );

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (unanswered.length) {
      setError(`Please choose your device's ${unanswered.map((q) => q.label).join(" and ")}.`);
      return;
    }
    const fd = new FormData(e.currentTarget);
    setPending(true);
    setError("");
    try {
      setResult(
        await api("/swaps", {
          json: {
            type,
            customer: { name: fd.get("name"), phone: fd.get("phone"), email: fd.get("email") ?? "" },
            device: {
              model: model === OTHER ? customModel : model,
              storage,
              grade,
              batteryHealth: battery,
              issues,
              options,
              notes: String(fd.get("notes") ?? "") || undefined,
            },
            targetProductId: type === "swap" ? target?.id : undefined,
          },
        }),
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Network error — please try again.");
    } finally {
      setPending(false);
    }
  }

  if (result) {
    return (
      <section className="container section" style={{ maxWidth: 720 }}>
        <div className={form.card} style={{ textAlign: "center", display: "grid", gap: 12, justifyItems: "center" }}>
          <CheckCircle2 size={56} color="#10b981" />
          <h1 className="section-title">Request received — {result.number}</h1>
          {result.estimate.max > 0 ? (
            <p>
              Estimated value: <strong>{formatGHS(result.estimate.min)} – {formatGHS(result.estimate.max)}</strong>
            </p>
          ) : (
            <p>We&apos;ll review your device and send you a quote.</p>
          )}
          <p style={{ color: "var(--text-muted)" }}>
            We&apos;ll call you within working hours to confirm. Bring the device, charger and ID to {STORE.address} for a
            free 10-minute inspection — the final offer is confirmed in person.
          </p>
          <Link href="/shop" className="btn btn-primary">
            Browse phones
          </Link>
        </div>
      </section>
    );
  }

  const balance = target && estimate ? Math.max(0, target.price - estimate.max) : null;

  return (
    <section className="container section" style={{ display: "grid", gap: 24, maxWidth: 980 }}>
      <header>
        <h1 className="section-title section-title-lg">Swap or sell your device</h1>
        <p style={{ color: "var(--text-muted)", marginTop: 8 }}>
          Get an instant estimate, then bring it in for a free inspection. Top up the difference with MoMo, card or cash.
        </p>
      </header>

      <form method="post" onSubmit={onSubmit} style={{ display: "grid", gap: 24, gridTemplateColumns: "minmax(0,1fr) minmax(260px,320px)", alignItems: "start" }} className="swap-grid">
        <div style={{ display: "grid", gap: 20 }}>
          <div className={form.card} style={{ display: "grid", gap: 16 }}>
            <div className={form.chips} role="radiogroup" aria-label="What would you like to do?">
              <button type="button" className={form.chip} aria-pressed={type === "swap"} onClick={() => setType("swap")}>
                <RefreshCcw size={14} /> Swap for another device
              </button>
              <button type="button" className={form.chip} aria-pressed={type === "sell"} onClick={() => setType("sell")}>
                <Wallet size={14} /> Sell for cash / MoMo
              </button>
            </div>
            <div className={form.row}>
              <label className={form.field}>
                <span className={form.label}>Your device</span>
                <select
                  className={form.select}
                  value={model}
                  onChange={(e) => {
                    setModel(e.target.value);
                    setStorage(e.target.value === OTHER ? "128GB" : Object.keys(TRADE_IN_TABLE[e.target.value])[0]);
                  }}
                >
                  {MODELS.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                  <option value={OTHER}>Other device…</option>
                </select>
              </label>
              {model === OTHER && (
                <label className={form.field}>
                  <span className={form.label}>Model name</span>
                  <input className={form.input} value={customModel} onChange={(e) => setCustomModel(e.target.value)} required minLength={2} placeholder="e.g. iPhone XR, Galaxy Note 20 or Pixel 7" />
                </label>
              )}
              <label className={form.field}>
                <span className={form.label}>Storage</span>
                <select className={form.select} value={storage} onChange={(e) => setStorage(e.target.value)}>
                  {storages.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>

            {questions.map((q) => (
              <div key={q.key} className={form.field}>
                <span className={form.label}>{q.label}</span>
                <div className={form.chips} role="radiogroup" aria-label={q.label}>
                  {q.answers.map((a) => (
                    <button key={a.value} type="button" className={form.chip} aria-pressed={options[q.key] === a.value} onClick={() => setAnswers((x) => ({ ...x, [q.key]: a.value }))}>
                      {a.value}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className={form.field}>
              <span className={form.label}>Condition</span>
              <div className={form.chips} role="radiogroup" aria-label="Condition">
                {(Object.keys(GRADE_INFO) as DeviceGrade[]).map((g) => (
                  <button key={g} type="button" className={form.chip} aria-pressed={grade === g} onClick={() => setGrade(g)} title={GRADE_INFO[g].hint}>
                    {GRADE_INFO[g].label}
                  </button>
                ))}
              </div>
              <span className={form.hint}>{GRADE_INFO[grade].hint}</span>
            </div>

            <label className={form.field}>
              <span className={form.label}>Battery health: {battery}%</span>
              <input type="range" min={60} max={100} value={battery} onChange={(e) => setBattery(Number(e.target.value))} />
              <span className={form.hint}>iPhone: Settings → Battery → Battery Health</span>
            </label>

            <div className={form.field}>
              <span className={form.label}>Any of these issues?</span>
              <div className={form.chips}>
                {TRADE_IN_ISSUES.map((issue) => (
                  <button
                    key={issue}
                    type="button"
                    className={form.chip}
                    aria-pressed={issues.includes(issue)}
                    onClick={() => setIssues((cur) => (cur.includes(issue) ? cur.filter((x) => x !== issue) : [...cur, issue]))}
                  >
                    {issue}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={form.card} style={{ display: "grid", gap: 16 }}>
            <h2 style={{ fontSize: 18 }}>Your details</h2>
            <div className={form.row}>
              <label className={form.field}>
                <span className={form.label}>Full name</span>
                <input className={form.input} name="name" required autoComplete="name" />
              </label>
              <label className={form.field}>
                <span className={form.label}>Phone / WhatsApp</span>
                <input className={form.input} name="phone" type="tel" required autoComplete="tel" placeholder="024 123 4567" />
              </label>
            </div>
            <label className={form.field}>
              <span className={form.label}>Email (optional)</span>
              <input className={form.input} name="email" type="email" autoComplete="email" />
            </label>
            <label className={form.field}>
              <span className={form.label}>Anything else we should know? (optional)</span>
              <textarea className={form.textarea} name="notes" maxLength={500} />
            </label>
          </div>
        </div>

        <aside className={form.card} style={{ position: "sticky", top: 24, display: "grid", gap: 12 }}>
          <h2 style={{ fontSize: 18 }}>Instant estimate</h2>
          {estimate ? (
            <p style={{ fontSize: 28, fontWeight: 700, color: "var(--purple)" }}>
              {formatGHS(estimate.min)} – {formatGHS(estimate.max)}
            </p>
          ) : (
            <p style={{ color: "var(--text-muted)" }}>We&apos;ll quote this device after a quick review.</p>
          )}
          {type === "swap" && target && (
            <div style={{ fontSize: 14, borderTop: "1px solid var(--border)", paddingTop: 12 }}>
              <p>
                Swapping for <strong>{target.name}</strong> ({formatGHS(target.price)})
              </p>
              {balance !== null && (
                <p>
                  You&apos;d top up from about <strong>{formatGHS(balance)}</strong>
                </p>
              )}
              <Link href={`/product/${target.slug}`} style={{ fontSize: 13 }}>
                View device
              </Link>
            </div>
          )}
          <p className={form.hint}>Estimates are indicative. Final offer after in-store inspection.</p>
          {error && <p className={form.alert} role="alert">{error}</p>}
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? "Sending…" : type === "swap" ? "Request swap" : "Request offer"}
          </button>
        </aside>
      </form>
    </section>
  );
}
