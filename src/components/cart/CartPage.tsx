"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, Home, Minus, Plus, X } from "lucide-react";
import { api } from "@/features/api";
import { asCoupon, MAX_QTY, useCart, type AppliedCoupon } from "@/features/cart/store";
import { useHydrated } from "@/features/hydration";
import { formatGHS as formatPrice, multiplyMoney } from "@/lib/money";
import { quote } from "@/lib/pricing";
import styles from "./CartPage.module.css";

function formatQty(n: number) {
  return String(n).padStart(2, "0");
}

export function CartPage() {
  const hydrated = useHydrated();
  const { lines, coupon, setQuantity, remove, setCoupon, clear } = useCart();
  const items = hydrated ? lines : [];
  const [code, setCode] = useState("");
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [applying, setApplying] = useState(false);

  const totals = quote(items, { method: "pickup" }, asCoupon(coupon));

  async function applyCoupon(e: FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setApplying(true);
    try {
      const c = await api<AppliedCoupon>("/coupons/validate", { json: { code, subtotal: totals.subtotal } });
      setCoupon(c);
      setCode("");
      setCouponMsg({ ok: true, text: `${c.code} applied — ${c.description}` });
    } catch (err) {
      setCouponMsg({ ok: false, text: (err as Error).message });
    } finally {
      setApplying(false);
    }
  }

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <div className={`container ${styles.breadcrumbInner}`}>
          <Link href="/" className={styles.crumb}>
            <Home size={18} />
            Home
          </Link>
          <ChevronRight size={12} />
          <span className={styles.crumbActive}>Shopping Cart</span>
        </div>
      </nav>

      <div className={`container ${styles.content}`}>
        <div className={styles.main}>
          <div className={styles.card}>
            <div className={styles.heading}>
              <h1>Shopping Cart</h1>
            </div>

            <div className={styles.tableHead} aria-hidden={items.length === 0}>
              <span className={styles.colProducts}>Products</span>
              <span className={styles.colPrice}>Price</span>
              <span className={styles.colQty}>Quantity</span>
              <span className={styles.colSubtotal}>Sub-Total</span>
            </div>

            {items.length === 0 ? (
              <div className={styles.empty}>
                <p>Your cart is empty.</p>
                <Link href="/shop" className={styles.returnBtn}>
                  <ArrowLeft size={20} aria-hidden />
                  Return to Shop
                </Link>
              </div>
            ) : (
              <ul className={styles.list}>
                {items.map((item) => (
                  <li key={item.key} className={styles.row}>
                    <div className={styles.product}>
                      <button
                        type="button"
                        className={styles.remove}
                        aria-label={`Remove ${item.name}`}
                        onClick={() => remove(item.key)}
                      >
                        <X size={14} strokeWidth={2.5} aria-hidden />
                      </button>
                      <Link href={`/product/${item.slug}`} className={styles.thumb}>
                        <Image
                          src={item.image}
                          alt=""
                          width={72}
                          height={72}
                          className={styles.thumbImg}
                        />
                      </Link>
                      <Link href={`/product/${item.slug}`} className={styles.title}>
                        {item.name}
                        <small style={{ display: "block", color: "var(--text-muted)" }}>
                          {item.variantLabel}
                          {item.color ? ` · ${item.color}` : ""}
                        </small>
                      </Link>
                    </div>

                    <div className={styles.price}>
                      <span className={styles.current}>{formatPrice(item.unitPrice)}</span>
                    </div>

                    <div className={styles.qty}>
                      <button
                        type="button"
                        className={styles.qtyBtn}
                        aria-label="Decrease quantity"
                        onClick={() => setQuantity(item.key, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        <Minus size={16} strokeWidth={2} aria-hidden />
                      </button>
                      <span className={styles.qtyValue}>
                        {formatQty(item.quantity)}
                      </span>
                      <button
                        type="button"
                        className={styles.qtyBtn}
                        aria-label="Increase quantity"
                        onClick={() => setQuantity(item.key, item.quantity + 1)}
                        disabled={item.quantity >= MAX_QTY}
                      >
                        <Plus size={16} strokeWidth={2} aria-hidden />
                      </button>
                    </div>

                    <p className={styles.lineTotal}>
                      {formatPrice(multiplyMoney(item.unitPrice, item.quantity))}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            {items.length > 0 && (
              <div className={styles.footerActions}>
                <Link href="/shop" className={styles.returnBtn}>
                  <ArrowLeft size={20} aria-hidden />
                  Return to Shop
                </Link>
                <button type="button" className={styles.updateBtn} onClick={clear}>
                  Clear cart
                </button>
              </div>
            )}
          </div>
        </div>

        <aside className={styles.aside}>
          <div className={styles.totalsCard}>
            <div className={styles.asideHeading}>
              <h2>Cart Totals</h2>
            </div>
            <div className={styles.totalsBody}>
              <div className={styles.totalsRows}>
                <div className={styles.totalsRow}>
                  <span>Sub-total</span>
                  <span className={styles.totalsValue}>{formatPrice(totals.subtotal)}</span>
                </div>
                {coupon && (
                  <div className={styles.totalsRow}>
                    <span>
                      Discount ({coupon.code}){" "}
                      <button type="button" onClick={() => setCoupon(undefined)} aria-label="Remove discount code" style={{ border: 0, background: "none", color: "var(--danger-500)", cursor: "pointer" }}>
                        remove
                      </button>
                    </span>
                    <span className={styles.totalsValue}>−{formatPrice(totals.discount)}</span>
                  </div>
                )}
                <div className={styles.totalsRow}>
                  <span>Delivery</span>
                  <span className={styles.totalsValue}>Calculated at checkout</span>
                </div>
              </div>
              <div className={styles.totalsDivider} />
              <div className={styles.grandTotal}>
                <span>Total</span>
                <span>{formatPrice(totals.total)}</span>
              </div>
            </div>
            <Link
              href="/checkout"
              className={styles.checkoutBtn}
              aria-disabled={items.length === 0}
              onClick={(e) => {
                if (items.length === 0) e.preventDefault();
              }}
            >
              Proceed to Checkout
              <ArrowRight size={24} aria-hidden />
            </Link>
          </div>

          <div className={styles.couponCard}>
            <div className={styles.asideHeading}>
              <h2>Coupon Code</h2>
            </div>
            <form method="post" className={styles.couponBody} onSubmit={applyCoupon}>
              <label className={styles.srOnly} htmlFor="coupon-code">
                Coupon code
              </label>
              <input
                id="coupon-code"
                type="text"
                className={styles.couponInput}
                placeholder="Enter Coupon Code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
              />
              <button type="submit" className={styles.applyBtn} disabled={applying || items.length === 0}>
                {applying ? "Checking…" : "Apply Coupon"}
              </button>
              {couponMsg && (
                <p role="status" style={{ fontSize: 13, color: couponMsg.ok ? "#047857" : "var(--danger-500)" }}>
                  {couponMsg.text}
                </p>
              )}
            </form>
          </div>
        </aside>
      </div>
    </div>
  );
}
