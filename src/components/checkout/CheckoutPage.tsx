"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ChevronRight, Home, MessageCircle, Receipt, ShieldCheck, ShoppingCart, Store, Truck, Wallet } from "lucide-react";
import { api, ApiError } from "@/features/api";
import { asCoupon, useCart, type CartLine } from "@/features/cart/store";
import { useHydrated } from "@/features/hydration";
import { toast } from "@/features/toast/store";
import { formatGHS, multiplyMoney } from "@/lib/money";
import { quote } from "@/lib/pricing";
import { customerSchema, ghanaPhone } from "@/lib/schemas";
import { GHANA_REGIONS, MOMO_NETWORKS, STORE, momoNetworkFor, type BranchCity } from "@/lib/store-info";
import type { DeliveryConfig } from "@/lib/types";
import styles from "./CheckoutPage.module.css";

type Defaults = { name: string; email: string; phone: string };
type Step = 1 | 2 | 3;
type Fulfil = BranchCity | "delivery";
type Payment = "momo" | "cod";
type Errors = Record<string, string>;

const STEPS = ["Your details", "Pickup or delivery", "Payment"] as const;
const NETWORK_LOGOS = Object.fromEntries(STORE.payment.networks.map((n) => [n.name, n.logo]));
/** Which step owns a field, so a server error can send the shopper back to it. */
const stepOf = (path: string): Step => (path.startsWith("customer") ? 1 : path.startsWith("delivery") ? 2 : 3);

/**
 * Three short steps (details → pickup or delivery → payment) with a progress bar, as on Jumia and
 * Shopify's three-page checkout. Finished steps stay on screen as one line with "Change".
 * All fields stay in one form, so Enter moves to the next step and the last step places the order.
 */
export function CheckoutPage({ defaults, delivery }: { defaults?: Defaults; delivery: DeliveryConfig }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const { lines, coupon, clear, setCoupon } = useCart();

  const [step, setStep] = useState<Step>(1);
  const [name, setName] = useState(defaults?.name ?? "");
  const [phone, setPhone] = useState(defaults?.phone ?? "");
  const [email, setEmail] = useState(defaults?.email ?? "");
  const [fulfil, setFulfil] = useState<Fulfil>(STORE.branches[0].city);
  const [region, setRegion] = useState("Greater Accra");
  const [city, setCity] = useState(GHANA_REGIONS["Greater Accra"][0]);
  const [address, setAddress] = useState("");
  const [houseInfo, setHouseInfo] = useState("");
  const [altPhone, setAltPhone] = useState("");
  const [riderNote, setRiderNote] = useState("");
  const [payment, setPayment] = useState<Payment>("momo");
  const [network, setNetwork] = useState<string>(momoNetworkFor(defaults?.phone ?? "") ?? MOMO_NETWORKS[0]);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const headings = useRef<Record<Step, HTMLHeadingElement | null>>({ 1: null, 2: null, 3: null });
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) headings.current[step]?.focus();
    moved.current = true;
  }, [step]);

  const method = fulfil === "delivery" ? "delivery" : "pickup";
  const totals = quote(lines, { method, region }, asCoupon(coupon), delivery);
  const deliveryLine =
    method === "pickup"
      ? { label: `Pickup (${fulfil})`, value: totals.deliveryFee ? formatGHS(totals.deliveryFee) : "Free" }
      : { label: `Delivery (${region})`, value: "Sent when it's ready" };
  const howSummary =
    method === "pickup" ? `Collect in ${fulfil} · ${deliveryLine.value}` : `Delivery to ${city}, ${region} · fee sent when it's ready`;
  /** The rider's number in +233 form; the field shows +233 in front, so people type the rest. */
  const altPhoneFull = altPhone.trim() ? `+233${altPhone.replace(/\D/g, "").replace(/^(233|0)/, "")}` : "";

  function checkStep(n: Step): Errors {
    const found: Errors = {};
    if (n === 1) {
      const r = customerSchema.safeParse({ name, phone, email });
      if (!r.success) for (const i of r.error.issues) found[`customer.${i.path.join(".")}`] ??= i.message;
    }
    if (n === 2 && method === "delivery") {
      if (address.trim().length < 5) found["delivery.address"] = "Enter a delivery address or landmark";
      if (altPhoneFull && !ghanaPhone.safeParse(altPhoneFull).success)
        found["delivery.altPhone"] = "Enter a Ghana number, e.g. 20 123 4567";
    }
    return found;
  }

  function goTo(n: Step) {
    setFormError(null);
    // Moving forward checks every step before the target; going back is always allowed.
    for (let s = 1 as Step; s < n; s = (s + 1) as Step) {
      const found = checkStep(s);
      if (Object.keys(found).length) {
        setErrors(found);
        setStep(s);
        if (s === step) focusFirstError(found);
        return;
      }
    }
    setErrors({});
    setStep(n);
  }

  function focusFirstError(found: Errors) {
    const first = Object.keys(found)[0];
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus());
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step < 3) return goTo((step + 1) as Step);
    const notes = (new FormData(e.currentTarget).get("notes") as string | null)?.trim() || undefined;
    setPending(true);
    setFormError(null);
    try {
      const result = await api<{ number: string }>("/orders", {
        json: {
          customer: { name, phone, email },
          lines: lines.map(({ productId, variantId, color, quantity }) => ({ productId, variantId, color, quantity })),
          delivery: method === "pickup" ? { method, branch: fulfil } : { method, region, city, address, houseInfo, altPhone: altPhoneFull, riderNote },
          payment: { method: payment, momoNetwork: payment === "momo" ? network : undefined },
          couponCode: coupon?.code,
          notes,
        },
      });
      clear();
      router.push(`/checkout/success?order=${result.number}`);
    } catch (err) {
      if (err instanceof ApiError) {
        const details = (err.details as { path: string; message: string }[] | undefined) ?? [];
        const found = Object.fromEntries(details.map((d) => [d.path, d.message]));
        setErrors(found);
        setFormError(err.message);
        if (details[0]) setStep(stepOf(details[0].path));
        if (err.code === "bad_request" && coupon) {
          setCoupon(undefined);
          toast({ title: "Discount removed", description: err.message, tone: "error" });
        }
      } else {
        setFormError("We couldn't reach the server. Check your connection and try again.");
      }
      setPending(false);
    }
  }

  const err = (path: string) =>
    errors[path] ? (
      <small id={`err-${path}`} className={styles.error}>
        {errors[path]}
      </small>
    ) : null;
  const invalid = (path: string) => ({
    "data-field": path,
    "aria-invalid": errors[path] ? true : undefined,
    "aria-describedby": errors[path] ? `err-${path}` : undefined,
  });
  const heading = (n: Step) => (
    <h2 ref={(el) => void (headings.current[n] = el)} tabIndex={-1}>
      {STEPS[n - 1]}
    </h2>
  );
  const done = (n: Step, label: string, text: string) =>
    step > n && (
      <div className={styles.done}>
        <Check size={18} aria-hidden />
        <p>
          <b>{label}:</b> {text}
        </p>
        <button type="button" onClick={() => goTo(n)} aria-label={`Change ${STEPS[n - 1].toLowerCase()}`}>
          Change
        </button>
      </div>
    );
  const summary = <Summary lines={hydrated ? lines : null} totals={totals} couponCode={coupon?.code} deliveryLine={deliveryLine} />;
  const emptyCart = !hydrated || lines.length === 0;

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <div className={`container ${styles.breadcrumbInner}`}>
          <Link href="/" className={styles.crumb}>
            <Home size={18} />
            Home
          </Link>
          <ChevronRight size={12} />
          <Link href="/cart" className={styles.crumb}>
            Shopping Cart
          </Link>
          <ChevronRight size={12} />
          <span className={styles.crumbActive}>Checkout</span>
        </div>
      </nav>

      <details className={styles.mobileSummary}>
        <summary>
          <span>
            <ShoppingCart size={18} aria-hidden /> Show order summary
          </span>
          <b>{formatGHS(totals.total)}</b>
        </summary>
        {summary}
      </details>

      <div className={`container ${styles.layout}`}>
        <form method="post" className={styles.main} onSubmit={handleSubmit} noValidate aria-busy={pending}>
          <h1 className={styles.title}>Checkout</h1>
          <ol className={styles.progress} aria-label="Checkout steps">
            {STEPS.map((label, i) => (
              <li key={label} data-state={i + 1 < step ? "done" : i + 1 === step ? "current" : undefined} aria-current={i + 1 === step ? "step" : undefined}>
                <span className={styles.srOnly}>Step {i + 1} of 3: </span>
                {label}
              </li>
            ))}
          </ol>

          <section className={styles.step} hidden={step !== 1} aria-label={STEPS[0]}>
            {heading(1)}
            <div className={styles.row2}>
              <label className={styles.field}>
                <span>Full name</span>
                <input name="name" autoComplete="name" placeholder="Ama Mensah" value={name} onChange={(e) => setName(e.target.value)} {...invalid("customer.name")} />
                {err("customer.name")}
              </label>
              <label className={styles.field}>
                <span>Phone number</span>
                <input
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="024 123 4567"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    const net = momoNetworkFor(e.target.value);
                    if (net) setNetwork(net);
                  }}
                  {...invalid("customer.phone")}
                />
                {err("customer.phone")}
              </label>
            </div>
            <label className={styles.field}>
              <span>
                Email <em>(optional, for your receipt)</em>
              </span>
              <input name="email" type="email" autoComplete="email" placeholder="ama@example.com" value={email} onChange={(e) => setEmail(e.target.value)} {...invalid("customer.email")} />
              {err("customer.email")}
            </label>
            <button type="button" className={styles.continue} onClick={() => goTo(2)}>
              Continue to pickup or delivery <ArrowRight size={18} aria-hidden />
            </button>
          </section>
          {done(1, "Details", `${name} · ${phone}`)}

          <section className={styles.step} hidden={step !== 2} aria-label={STEPS[1]}>
            {heading(2)}
            <fieldset className={styles.options}>
              <legend className={styles.srOnly}>How would you like to get your order?</legend>
              {STORE.branches.map((b) => (
                <label key={b.city} className={styles.option}>
                  <input type="radio" name="fulfil" value={b.city} checked={fulfil === b.city} onChange={() => setFulfil(b.city)} />
                  <Store size={22} strokeWidth={1.6} aria-hidden />
                  <span>
                    <b>Collect in {b.city}</b>
                    <small>{b.place}</small>
                  </span>
                  <i>{delivery.pickupFee ? formatGHS(delivery.pickupFee) : "Free"}</i>
                </label>
              ))}
              <label className={styles.option}>
                <input type="radio" name="fulfil" value="delivery" checked={fulfil === "delivery"} onChange={() => setFulfil("delivery")} />
                <Truck size={22} strokeWidth={1.6} aria-hidden />
                <span>
                  <b>Deliver to me</b>
                  <small>Our own rider · price sent when it&apos;s ready</small>
                </span>
              </label>
            </fieldset>
            {method === "pickup" ? (
              <p className={styles.note}>
                <Store size={16} aria-hidden />
                <span>Open {STORE.hours}. We&apos;ll call you when it&apos;s ready, and you can check your device before you pay.</span>
              </p>
            ) : (
              <>
                <div className={styles.row2}>
                  <label className={styles.field}>
                    <span>Region</span>
                    <select
                      value={region}
                      onChange={(e) => {
                        setRegion(e.target.value);
                        setCity(GHANA_REGIONS[e.target.value]?.[0] ?? "");
                      }}
                    >
                      {Object.keys(GHANA_REGIONS).map((r) => (
                        <option key={r}>{r}</option>
                      ))}
                    </select>
                  </label>
                  <label className={styles.field}>
                    <span>City / area</span>
                    <select value={city} onChange={(e) => setCity(e.target.value)}>
                      {(GHANA_REGIONS[region] ?? []).map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className={styles.field}>
                  <span>Address, GhanaPost GPS or landmark</span>
                  <input
                    name="address"
                    autoComplete="street-address"
                    placeholder="e.g. GA-183-8164, near Madina Zongo Junction"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    {...invalid("delivery.address")}
                  />
                  {err("delivery.address")}
                </label>
                <p className={styles.subhead}>
                  Additional notes <em>Optional</em>
                </p>
                <div className={styles.row2}>
                  <label className={styles.field}>
                    <span>House number, building or gate</span>
                    <input name="houseInfo" maxLength={120} placeholder="e.g. Blue gate, house 12" value={houseInfo} onChange={(e) => setHouseInfo(e.target.value)} />
                  </label>
                  <label className={styles.field}>
                    <span>Another number the rider can call</span>
                    <span className={styles.prefixed}>
                      <b aria-hidden>+233</b>
                      <input
                        name="altPhone"
                        type="tel"
                        inputMode="tel"
                        placeholder="20 123 4567"
                        aria-label="Another number the rider can call, after +233"
                        value={altPhone}
                        onChange={(e) => setAltPhone(e.target.value)}
                        {...invalid("delivery.altPhone")}
                      />
                    </span>
                    {err("delivery.altPhone")}
                  </label>
                </div>
                <label className={styles.field}>
                  <span>Note for the rider</span>
                  <textarea name="riderNote" rows={3} maxLength={300} placeholder="e.g. Please call when you get to the junction" value={riderNote} onChange={(e) => setRiderNote(e.target.value)} />
                </label>
                <ul className={styles.info}>
                  <li>
                    <Truck size={20} aria-hidden />
                    <span>
                      <b>Our own techassure rider brings it</b>
                      Your package goes straight from our shop to you with one of our riders.
                    </span>
                  </li>
                  <li>
                    <Receipt size={20} aria-hidden />
                    <span>
                      <b>Delivery fee: paid to our rider when it arrives</b>
                      When your package is ready and handed to our rider, we&apos;ll send you the delivery price by SMS, WhatsApp and
                      email{email.trim() ? "" : " (if you add one in step 1)"}. You can also see it on the Track order page.
                    </span>
                  </li>
                </ul>
              </>
            )}
            <button type="button" className={styles.continue} onClick={() => goTo(3)}>
              Continue to payment <ArrowRight size={18} aria-hidden />
            </button>
          </section>
          {done(2, "Getting it", howSummary)}

          <section className={styles.step} hidden={step !== 3} aria-label={STEPS[2]}>
            {heading(3)}
            <fieldset className={styles.options}>
              <legend className={styles.srOnly}>Payment method</legend>
              <label className={styles.option}>
                <input type="radio" name="payment" value="momo" checked={payment === "momo"} onChange={() => setPayment("momo")} />
                <span className={styles.logos} aria-hidden>
                  {STORE.payment.networks.map((n) => (
                    <Image key={n.name} src={n.logo} alt="" width={24} height={24} />
                  ))}
                </span>
                <span>
                  <b>Mobile money</b>
                  <small>{MOMO_NETWORKS.join(", ")}</small>
                </span>
              </label>
              <label className={styles.option}>
                <input type="radio" name="payment" value="cod" checked={payment === "cod"} onChange={() => setPayment("cod")} />
                <Wallet size={22} strokeWidth={1.6} aria-hidden />
                <span>
                  <b>Pay on {method === "pickup" ? "pickup" : "delivery"}</b>
                  <small>Cash or MoMo when you get it</small>
                </span>
              </label>
            </fieldset>
            {payment === "momo" ? (
              <>
                <fieldset className={styles.networks}>
                  <legend>Network</legend>
                  {MOMO_NETWORKS.map((n) => (
                    <label key={n}>
                      <input type="radio" name="momoNetwork" value={n} checked={network === n} onChange={() => setNetwork(n)} />
                      <Image src={NETWORK_LOGOS[n]} alt="" width={26} height={26} />
                      {n}
                    </label>
                  ))}
                </fieldset>
                {err("payment.momoNetwork")}
                <p className={styles.note}>
                  <ShieldCheck size={16} aria-hidden />
                  <span>
                    You&apos;ll get a prompt on <b>{phone || "your phone"}</b> to approve {formatGHS(totals.total)} with your PIN.
                  </span>
                </p>
              </>
            ) : (
              <p className={styles.note}>
                <Wallet size={16} aria-hidden />
                <span>Pay with cash or MoMo when you {method === "pickup" ? "collect" : "receive"} your order.</span>
              </p>
            )}
            <details className={styles.more}>
              <summary>
                Add a note for us <em>(optional)</em>
              </summary>
              <textarea name="notes" rows={3} maxLength={500} placeholder="Delivery time, who's collecting, etc." aria-label="Order note" />
            </details>
            {formError && (
              <p role="alert" className={styles.formError}>
                {formError}
              </p>
            )}
            <button type="submit" className={styles.place} disabled={emptyCart || pending}>
              {pending ? "Placing order…" : `Place order · ${formatGHS(totals.total)}`}
            </button>
          </section>
          {step < 3 && formError && (
            <p role="alert" className={styles.formError}>
              {formError}
            </p>
          )}
        </form>

        <aside className={styles.sidebar}>{summary}</aside>
      </div>
    </div>
  );
}

function Summary({
  lines,
  totals,
  couponCode,
  deliveryLine,
}: {
  lines: CartLine[] | null;
  totals: ReturnType<typeof quote>;
  couponCode?: string;
  deliveryLine: { label: string; value: string };
}) {
  return (
    <div className={styles.summary}>
      <h2>Order summary</h2>
      {lines === null ? null : lines.length === 0 ? (
        <p className={styles.empty}>
          Your cart is empty. <Link href="/shop">Browse the shop</Link>
        </p>
      ) : (
        <ul className={styles.items}>
          {lines.map((l) => (
            <li key={l.key}>
              <span className={styles.thumb}>
                <Image src={l.image} alt="" width={64} height={64} />
                <i>{l.quantity}</i>
              </span>
              <span>
                <b>{l.name}</b>
                <small>
                  {l.variantLabel}
                  {l.color ? ` · ${l.color}` : ""}
                </small>
              </span>
              <em>{formatGHS(multiplyMoney(l.unitPrice, l.quantity))}</em>
            </li>
          ))}
        </ul>
      )}
      <dl className={styles.totals}>
        <div>
          <dt>Subtotal</dt>
          <dd>{formatGHS(totals.subtotal)}</dd>
        </div>
        {totals.discount > 0 && (
          <div>
            <dt>Discount ({couponCode})</dt>
            <dd>−{formatGHS(totals.discount)}</dd>
          </div>
        )}
        <div>
          <dt>{deliveryLine.label}</dt>
          <dd>{deliveryLine.value}</dd>
        </div>
      </dl>
      <p className={styles.grand}>
        <span>{totals.deliveryLater ? "Total today" : "Total"}</span>
        <b>{formatGHS(totals.total)}</b>
      </p>
      {totals.deliveryLater && (
        <p className={styles.later}>
          <Receipt size={16} aria-hidden /> Excludes delivery. We&apos;ll send the rider&apos;s fee when your order is on its way, and you pay the rider when it arrives.
        </p>
      )}
      <ul className={styles.trust}>
        <li>
          <Check size={16} aria-hidden /> Check your device before you pay at pickup
        </li>
        <li>
          <MessageCircle size={16} aria-hidden /> Questions?{" "}
          <a href={STORE.whatsapp} target="_blank" rel="noopener noreferrer">
            WhatsApp {STORE.phoneDisplay}
          </a>
        </li>
      </ul>
    </div>
  );
}
