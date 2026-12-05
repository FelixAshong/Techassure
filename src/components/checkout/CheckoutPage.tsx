"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Banknote, Building2, ChevronRight, CreditCard, Home, Store, Truck } from "lucide-react";
import { api, ApiError } from "@/features/api";
import { asCoupon, useCart } from "@/features/cart/store";
import { useHydrated } from "@/features/hydration";
import { toast } from "@/features/toast/store";
import { formatGHS } from "@/lib/money";
import { quote } from "@/lib/pricing";
import { GHANA_REGIONS, MOMO_NETWORKS, STORE } from "@/lib/store-info";
import type { DeliveryConfig, DeliveryMethod, PaymentMethod } from "@/lib/types";
import styles from "./CheckoutPage.module.css";

type Defaults = { name: string; email: string; phone: string };

const PAYMENTS: { id: PaymentMethod; label: string; icon: React.ReactNode }[] = [
  { id: "momo", label: "Mobile Money", icon: <span className={styles.momoMark} aria-hidden>MoMo</span> },
  { id: "card", label: "Debit / Credit Card", icon: <CreditCard size={28} strokeWidth={1.5} aria-hidden /> },
  { id: "cod", label: "Pay on Delivery / Pickup", icon: <Banknote size={28} strokeWidth={1.5} aria-hidden /> },
  { id: "bank", label: "Bank Transfer", icon: <Building2 size={28} strokeWidth={1.5} aria-hidden /> },
];

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      className={[styles.payOption, active ? styles.payOptionActive : ""].join(" ")}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function CheckoutPage({ defaults, delivery }: { defaults?: Defaults; delivery: DeliveryConfig }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const { lines, coupon, clear, setCoupon } = useCart();
  const [method, setMethod] = useState<DeliveryMethod>("pickup");
  const [payment, setPayment] = useState<PaymentMethod>("momo");
  const [region, setRegion] = useState("Greater Accra");
  const [city, setCity] = useState(GHANA_REGIONS["Greater Accra"][0]);
  const [error, setError] = useState<{ message: string; details?: { path: string; message: string }[] } | null>(null);
  const [pending, setPending] = useState(false);

  const totals = quote(lines, { method, region }, asCoupon(coupon), delivery);
  const toFree = method === "delivery" && region === "Greater Accra" && !totals.freeDelivery
    ? delivery.freeThreshold - (totals.subtotal - totals.discount)
    : 0;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => (fd.get(k) as string | null)?.trim() || undefined;
    setPending(true);
    setError(null);
    try {
      const result = await api<{ number: string }>("/orders", {
        json: {
          customer: { name: get("name"), phone: get("phone"), email: get("email") ?? "" },
          lines: lines.map(({ productId, variantId, color, quantity }) => ({ productId, variantId, color, quantity })),
          delivery: method === "pickup" ? { method } : { method, region, city, address: get("address") },
          payment: { method: payment, momoNetwork: payment === "momo" ? get("momoNetwork") : undefined },
          couponCode: coupon?.code,
          notes: get("notes"),
        },
      });
      clear();
      router.push(`/checkout/success?order=${result.number}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setError({ message: err.message, details: err.details as { path: string; message: string }[] | undefined });
        if (err.code === "bad_request" && coupon) {
          setCoupon(undefined);
          toast({ title: "Discount removed", description: err.message, tone: "error" });
        }
      } else {
        setError({ message: "Network error — check your connection and try again." });
      }
      setPending(false);
    }
  }

  const fieldError = (path: string) => error?.details?.find((d) => d.path === path)?.message;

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

      <div className={`container ${styles.content}`}>
        <form method="post" className={styles.layout} onSubmit={handleSubmit} noValidate>
          <div className={styles.main}>
            <section className={styles.card}>
              <div className={styles.heading}>
                <h1>Contact details</h1>
              </div>
              <div className={styles.formBody}>
                <div className={styles.row2}>
                  <label className={styles.field}>
                    <span>Full name</span>
                    <input name="name" required autoComplete="name" defaultValue={defaults?.name} aria-invalid={!!fieldError("customer.name")} />
                    {fieldError("customer.name") && <small role="alert">{fieldError("customer.name")}</small>}
                  </label>
                  <label className={styles.field}>
                    <span>Phone number</span>
                    <input name="phone" type="tel" required autoComplete="tel" placeholder="024 123 4567" defaultValue={defaults?.phone} aria-invalid={!!fieldError("customer.phone")} />
                    {fieldError("customer.phone") && <small role="alert">{fieldError("customer.phone")}</small>}
                  </label>
                </div>
                <label className={styles.field}>
                  <span>
                    Email <em>(Optional — for your receipt)</em>
                  </span>
                  <input name="email" type="email" autoComplete="email" defaultValue={defaults?.email} />
                </label>
              </div>
            </section>

            <section className={styles.card}>
              <div className={styles.heading}>
                <h2>Pickup or delivery</h2>
              </div>
              <div className={styles.paymentGrid} role="radiogroup" aria-label="Fulfilment method">
                <Choice active={method === "pickup"} onClick={() => setMethod("pickup")}>
                  <Store size={28} strokeWidth={1.5} aria-hidden />
                  <span>Pick up in store — {delivery.pickupFee ? formatGHS(delivery.pickupFee) : "Free"}</span>
                </Choice>
                <Choice active={method === "delivery"} onClick={() => setMethod("delivery")}>
                  <Truck size={28} strokeWidth={1.5} aria-hidden />
                  <span>Deliver to me</span>
                </Choice>
              </div>
              {method === "pickup" ? (
                <p className={styles.codNote}>
                  Collect from {STORE.address}, {STORE.city} · {STORE.hours}. We&apos;ll call you when it&apos;s ready.
                </p>
              ) : (
                <div className={styles.cardFields}>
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
                      <span>City / Area</span>
                      <select value={city} onChange={(e) => setCity(e.target.value)}>
                        {(GHANA_REGIONS[region] ?? []).map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className={styles.field}>
                    <span>Address, GhanaPost GPS or landmark</span>
                    <input name="address" required autoComplete="street-address" placeholder="e.g. GA-183-8164, near Madina Zongo Junction" aria-invalid={!!fieldError("delivery.address")} />
                    {fieldError("delivery.address") && <small role="alert">{fieldError("delivery.address")}</small>}
                  </label>
                  {toFree > 0 && (
                    <p className={styles.codNote}>Add {formatGHS(toFree)} more for free delivery within Accra.</p>
                  )}
                </div>
              )}
            </section>

            <section className={styles.card}>
              <div className={styles.heading}>
                <h2>Payment</h2>
              </div>
              <div className={styles.paymentGrid} role="radiogroup" aria-label="Payment method">
                {PAYMENTS.map((p) => (
                  <Choice key={p.id} active={payment === p.id} onClick={() => setPayment(p.id)}>
                    {p.icon}
                    <span>{p.label}</span>
                  </Choice>
                ))}
              </div>
              {payment === "momo" && (
                <div className={styles.cardFields}>
                  <label className={styles.field}>
                    <span>Network</span>
                    <select name="momoNetwork" defaultValue={MOMO_NETWORKS[0]}>
                      {MOMO_NETWORKS.map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                  <p className={styles.codNote}>You&apos;ll get a prompt on the phone number above to approve the payment.</p>
                </div>
              )}
              {payment === "card" && (
                <p className={styles.codNote}>
                  You&apos;ll enter your card on our payment partner&apos;s secure page — we never see or store card numbers.
                </p>
              )}
              {payment === "cod" && (
                <p className={styles.codNote}>Pay with cash or MoMo when you collect or when your order arrives.</p>
              )}
              {payment === "bank" && (
                <p className={styles.codNote}>We&apos;ll send our bank details by SMS. Your order is confirmed once the transfer lands.</p>
              )}
            </section>

            <section className={styles.card}>
              <div className={styles.heading}>
                <h2>Additional information</h2>
              </div>
              <div className={styles.formBody}>
                <label className={styles.field}>
                  <span>
                    Order notes <em>(Optional)</em>
                  </span>
                  <textarea name="notes" rows={3} maxLength={500} placeholder="Preferred colour, delivery time, etc." />
                </label>
              </div>
            </section>
          </div>

          <aside className={styles.sidebar}>
            <div className={styles.summary}>
              <div className={styles.heading}>
                <h2>Order summary</h2>
              </div>
              <div className={styles.summaryBody}>
                {!hydrated ? null : lines.length === 0 ? (
                  <p className={styles.emptySummary}>
                    Your cart is empty. <Link href="/shop">Browse shop</Link>
                  </p>
                ) : (
                  <ul className={styles.summaryItems}>
                    {lines.map((l) => (
                      <li key={l.key} className={styles.summaryItem}>
                        <div className={styles.summaryThumb}>
                          <Image src={l.image} alt="" width={64} height={64} className={styles.summaryImg} />
                        </div>
                        <div className={styles.summaryMeta}>
                          <p>{l.name}</p>
                          <span>
                            {l.variantLabel}
                            {l.color ? ` · ${l.color}` : ""} — {l.quantity} × {formatGHS(l.unitPrice)}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                <div className={styles.totalsRows}>
                  <div className={styles.totalsRow}>
                    <span>Sub-total</span>
                    <span className={styles.totalsValue}>{formatGHS(totals.subtotal)}</span>
                  </div>
                  {totals.discount > 0 && (
                    <div className={styles.totalsRow}>
                      <span>Discount ({coupon?.code})</span>
                      <span className={styles.totalsValue}>−{formatGHS(totals.discount)}</span>
                    </div>
                  )}
                  <div className={styles.totalsRow}>
                    <span>{method === "pickup" ? "Pickup" : "Delivery"}</span>
                    <span className={styles.totalsValue}>{totals.deliveryFee ? formatGHS(totals.deliveryFee) : "Free"}</span>
                  </div>
                </div>
                <div className={styles.totalsDivider} />
                <div className={styles.totalsTotal}>
                  <span>Total</span>
                  <span>{formatGHS(totals.total)}</span>
                </div>

                {error && (
                  <p role="alert" style={{ color: "var(--danger-500)", fontSize: 14, marginTop: 12 }}>
                    {error.message}
                  </p>
                )}

                <button type="submit" className={styles.placeOrder} disabled={!hydrated || lines.length === 0 || pending}>
                  {pending ? "Placing order…" : "Place order"}
                  <ArrowRight size={24} strokeWidth={2} aria-hidden />
                </button>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
