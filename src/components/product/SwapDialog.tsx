"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, MessageCircle, RefreshCcw, Search, X } from "lucide-react";
import { api, ApiError } from "@/features/api";
import { useSession } from "@/features/auth/session";
import { formatGHS } from "@/lib/money";
import { STORE } from "@/lib/store-info";
import { deviceQuestions, estimateTradeIn, GRADE_INFO, TRADE_IN_ISSUES, TRADE_IN_TABLE } from "@/lib/trade-in";
import type { DeviceGrade } from "@/lib/types";
import styles from "./SwapDialog.module.css";

export type SwapResult = { number: string; device: string; estimate: { min: number; max: number } };
type Target = { id: string; name: string; price: number };

const BRANDS = ["Apple", "Samsung", "Google", "Other"] as const;
type Brand = (typeof BRANDS)[number];
const brandOf = (model: string): Brand => (model.startsWith("Samsung") ? "Samsung" : model.startsWith("Google") ? "Google" : "Apple");
const MODELS = Object.keys(TRADE_IN_TABLE);
const ANY_STORAGE = ["64GB", "128GB", "256GB", "512GB", "1TB"];
const BATTERY = [
  { label: "90% or more", value: 95 },
  { label: "80 – 89%", value: 85 },
  { label: "Under 80%", value: 75 },
  { label: "Not sure", value: undefined },
] as const;
const STEPS = ["Your device", "Its condition", "Your details", "Done"];
const PHONE_RE = /^(?:\+233|0)\d{9}$/;

/** Choice button with aria-pressed, used for every option in the window. */
function Opt({ on, onClick, label, hint }: { on: boolean; onClick: () => void; label: string; hint?: string }) {
  return (
    <button type="button" className={on ? styles.optOn : styles.opt} aria-pressed={on} onClick={onClick}>
      <span>{label}</span>
      {hint && <small>{hint}</small>}
    </button>
  );
}

/**
 * "Swap my device" window on the product page: device, condition, contact details, then a swap
 * request staff see under Admin → Swaps. Prices come from the store's trade-in table; the final
 * price is agreed after the device is checked at a branch.
 */
export function SwapDialog({
  open,
  target,
  onClose,
  onDone,
}: {
  open: boolean;
  target: Target;
  onClose: () => void;
  onDone: (r: SwapResult) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const user = useSession((s) => s.user);
  const [step, setStep] = useState(0);
  const [brand, setBrand] = useState<Brand | null>(null);
  const [q, setQ] = useState("");
  const [model, setModel] = useState("");
  const [storage, setStorage] = useState("");
  const [grade, setGrade] = useState<DeviceGrade | null>(null);
  const [battery, setBattery] = useState<number | undefined | null>(null);
  const [issues, setIssues] = useState<string[]>([]);
  // Answers to the device questions (SIM, network lock, Wi-Fi / Cellular), by question key.
  const [answers, setAnswers] = useState<Record<string, string>>({});
  // null until the shopper types; until then a signed-in shopper's details are used.
  const [nameInput, setName] = useState<string | null>(null);
  const [phoneInput, setPhone] = useState<string | null>(null);
  const [branch, setBranch] = useState<string>(STORE.branches[0].city);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<SwapResult | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const name = nameInput ?? user?.name ?? "";
  const phone = phoneInput ?? user?.phone ?? "";
  const listed = brand !== "Other" && model in TRADE_IN_TABLE;
  const storages = listed ? Object.keys(TRADE_IN_TABLE[model]) : ANY_STORAGE;
  const models = brand && brand !== "Other" ? MODELS.filter((m) => brandOf(m) === brand && m.toLowerCase().includes(q.trim().toLowerCase())) : [];
  const questions = useMemo(() => (model.trim() ? deviceQuestions(model) : []), [model]);
  // Only answers to this device's questions (a different model may ask different ones).
  const options = useMemo(
    () => Object.fromEntries(questions.flatMap((q) => (answers[q.key] ? [[q.key, answers[q.key]]] : []))),
    [questions, answers],
  );
  const estimate = useMemo(
    () =>
      listed && storage && grade
        ? estimateTradeIn({ model, storage, grade, batteryHealth: battery ?? undefined, issues, options })
        : null,
    [listed, model, storage, grade, battery, issues, options],
  );
  const phoneOk = PHONE_RE.test(phone.replace(/[\s-]/g, ""));
  const ready = [
    () => model.trim().length >= 2 && !!storage && questions.every((q) => options[q.key]),
    () => !!grade && battery !== null,
    () => name.trim().length >= 2 && phoneOk,
  ];

  const pickBrand = (b: Brand) => {
    if (b === brand) return;
    setBrand(b);
    setModel("");
    setStorage("");
    setQ("");
  };
  const pickModel = (m: string) => {
    setModel(m);
    setStorage(Object.keys(TRADE_IN_TABLE[m])[0]);
  };

  async function submit() {
    setPending(true);
    setError("");
    try {
      const swap = await api<{ number: string; estimate: { min: number; max: number } }>("/swaps", {
        json: {
          type: "swap",
          customer: { name: name.trim(), phone: phone.replace(/[\s-]/g, ""), email: user?.email ?? "" },
          device: { model: model.trim(), storage, grade, batteryHealth: battery ?? undefined, issues, options, notes: `Prefers the ${branch} branch` },
          targetProductId: target.id,
        },
      });
      const r = { number: swap.number, device: [`${model.trim()} ${storage}`, ...Object.values(options)].join(" · "), estimate: swap.estimate };
      setResult(r);
      setStep(3);
      onDone(r);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  const next = () => {
    if (!ready[step]?.()) return;
    if (step === 2) void submit();
    else setStep(step + 1);
  };
  const range = (e: { min: number; max: number }) => (e.min === e.max ? formatGHS(e.max) : `${formatGHS(e.min)} – ${formatGHS(e.max)}`);
  const youPay = (e: { min: number; max: number }) => range({ min: Math.max(0, target.price - e.max), max: Math.max(0, target.price - e.min) });
  const waText = encodeURIComponent(
    result ? `Hi ${STORE.name}, about my swap ${result.number}: my ${result.device} for the ${target.name}.` : `Hi ${STORE.name}, I'd like to swap my ${model} ${storage} for the ${target.name}. Here are photos:`,
  );

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="swap-title"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
    >
      <div className={styles.panel}>
        <header className={styles.head}>
          <span className={styles.headIcon}>
            <RefreshCcw size={20} />
          </span>
          <div>
            <h2 id="swap-title">Swap my device</h2>
            <p>
              Towards your {target.name} · {formatGHS(target.price)}
            </p>
          </div>
          <button type="button" className={styles.close} aria-label="Close" onClick={() => ref.current?.close()}>
            <X size={18} />
          </button>
        </header>
        <div className={styles.progress} aria-hidden>
          {STEPS.map((s, i) => (
            <i key={s} className={i <= step ? styles.barOn : undefined} />
          ))}
        </div>
        <p className={styles.stepLabel}>
          Step {step + 1} of 4 · {STEPS[step]}
        </p>

        <div className={styles.body}>
          {step === 0 && (
            <>
              <fieldset className={styles.q}>
                <legend>What do you have?</legend>
                <div className={styles.brands}>
                  {BRANDS.map((b) => (
                    <Opt key={b} on={brand === b} onClick={() => pickBrand(b)} label={b === "Other" ? "Something else" : b} />
                  ))}
                </div>
              </fieldset>
              {brand && brand !== "Other" && (
                <fieldset className={styles.q}>
                  <legend>Which model?</legend>
                  <label className={styles.search}>
                    <Search size={16} aria-hidden />
                    <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${brand} models`} aria-label="Search models" />
                  </label>
                  <div className={styles.opts}>
                    {models.map((m) => (
                      <Opt key={m} on={model === m} onClick={() => pickModel(m)} label={m} />
                    ))}
                    {models.length === 0 && <p className={styles.muted}>No match. Choose &ldquo;Something else&rdquo; and type it in.</p>}
                  </div>
                </fieldset>
              )}
              {brand === "Other" && (
                <label className={styles.field}>
                  <span>Your device</span>
                  <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="e.g. iPhone XR, Galaxy Note 20 or Pixel 7" maxLength={80} />
                </label>
              )}
              {model && (
                <fieldset className={styles.q}>
                  <legend>Storage</legend>
                  <div className={styles.opts}>
                    {storages.map((s) => (
                      <Opt key={s} on={storage === s} onClick={() => setStorage(s)} label={s} />
                    ))}
                  </div>
                </fieldset>
              )}
              {model &&
                questions.map((q) => (
                  <fieldset key={q.key} className={styles.q}>
                    <legend>{q.label}</legend>
                    <div className={styles.opts}>
                      {q.answers.map((a) => (
                        <Opt key={a.value} on={options[q.key] === a.value} onClick={() => setAnswers((x) => ({ ...x, [q.key]: a.value }))} label={a.value} />
                      ))}
                    </div>
                  </fieldset>
                ))}
            </>
          )}

          {step === 1 && (
            <>
              <fieldset className={styles.q}>
                <legend>What condition is it in?</legend>
                <div className={styles.opts}>
                  {(Object.keys(GRADE_INFO) as DeviceGrade[]).map((g) => (
                    <Opt key={g} on={grade === g} onClick={() => setGrade(g)} label={GRADE_INFO[g].label} hint={GRADE_INFO[g].hint} />
                  ))}
                </div>
              </fieldset>
              <fieldset className={styles.q}>
                <legend>Battery health</legend>
                <div className={styles.opts}>
                  {BATTERY.map((b) => (
                    <Opt key={b.label} on={battery === b.value && battery !== null} onClick={() => setBattery(b.value)} label={b.label} />
                  ))}
                </div>
              </fieldset>
              <fieldset className={styles.q}>
                <legend>Anything not working? Tick all that apply</legend>
                <div className={styles.opts}>
                  {TRADE_IN_ISSUES.map((i) => (
                    <Opt
                      key={i}
                      on={issues.includes(i)}
                      onClick={() => setIssues((xs) => (xs.includes(i) ? xs.filter((x) => x !== i) : [...xs, i]))}
                      label={i}
                    />
                  ))}
                </div>
              </fieldset>
            </>
          )}

          {step === 2 && (
            <>
              <div className={styles.offer}>
                {estimate ? (
                  <>
                    <p>We would pay about</p>
                    <strong>{range(estimate)}</strong>
                    <small>for your {model} {storage}</small>
                  </>
                ) : (
                  <>
                    <p>Your {model.trim()} {storage}</p>
                    <strong className={styles.offerSmall}>We&apos;ll send you a price</strong>
                    <small>It isn&apos;t on our price list yet, so a staff member will quote it.</small>
                  </>
                )}
              </div>
              {estimate && (
                <dl className={styles.sum}>
                  <div>
                    <dt>{target.name}</dt>
                    <dd>{formatGHS(target.price)}</dd>
                  </div>
                  <div className={styles.minus}>
                    <dt>Your {model}</dt>
                    <dd>− {range(estimate)}</dd>
                  </div>
                  <div className={styles.total}>
                    <dt>You pay about</dt>
                    <dd>{youPay(estimate)}</dd>
                  </div>
                </dl>
              )}
              <fieldset className={styles.q}>
                <legend>Where will you bring it?</legend>
                <div className={styles.opts}>
                  {STORE.branches.map((b) => (
                    <Opt key={b.city} on={branch === b.city} onClick={() => setBranch(b.city)} label={`${b.city} branch`} hint={b.place} />
                  ))}
                </div>
              </fieldset>
              <div className={styles.fields}>
                <label className={styles.field}>
                  <span>Your name</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />
                </label>
                <label className={styles.field}>
                  <span>Phone or WhatsApp</span>
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" inputMode="tel" placeholder="024 123 4567" aria-invalid={phone !== "" && !phoneOk} />
                  {phone !== "" && !phoneOk && <small className={styles.err}>Enter a Ghana number, e.g. 024 123 4567</small>}
                </label>
              </div>
              {error && (
                <p className={styles.err} role="alert">
                  {error}
                </p>
              )}
            </>
          )}

          {step === 3 && result && (
            <div className={styles.done}>
              <span className={styles.ok}>
                <Check size={30} strokeWidth={2.6} />
              </span>
              <h3>Swap request sent</h3>
              <p>
                Your {result.device} for the {target.name}.{" "}
                {result.estimate.max > 0 ? (
                  <>
                    You pay about <b>{youPay(result.estimate)}</b>.
                  </>
                ) : (
                  "We'll send you a price."
                )}
              </p>
              <span className={styles.ref}>Ref {result.number}</span>
              <ol>
                <li>We call you within working hours to confirm the price.</li>
                <li>Back up your phone and sign out of iCloud or Google.</li>
                <li>
                  Bring it with your ID to the {branch} branch, {STORE.hours}. We check it, then you pay the difference and leave with your new
                  device.
                </li>
              </ol>
            </div>
          )}
        </div>

        <footer className={styles.foot}>
          {step === 3 ? (
            <>
              <span className={styles.est}>Questions? WhatsApp {STORE.phoneDisplay}</span>
              <button type="button" className={styles.primary} onClick={() => ref.current?.close()}>
                Done
              </button>
            </>
          ) : (
            <>
              {step > 0 && (
                <button type="button" className={styles.back} aria-label="Back" onClick={() => setStep(step - 1)}>
                  <ChevronLeft size={18} />
                </button>
              )}
              <span className={styles.est}>
                {estimate ? (
                  <>
                    <small>Your estimate</small>
                    <b>{range(estimate)}</b>
                  </>
                ) : (
                  <small>{model ? "Answer a few questions to see a price" : "Pick your device to see a price"}</small>
                )}
              </span>
              {step === 2 && (
                <a className={styles.wa} href={`${STORE.whatsapp}?text=${waText}`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle size={16} /> Send photos
                </a>
              )}
              <button type="button" className={styles.primary} onClick={next} disabled={!ready[step]() || pending}>
                {step === 2 ? (pending ? "Sending…" : "Send swap request") : "Continue"}
                {step < 2 && <ChevronRight size={16} />}
              </button>
            </>
          )}
        </footer>
      </div>
    </dialog>
  );
}
