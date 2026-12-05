"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShoppingCart, X } from "lucide-react";
import { cartCount, cartSubtotal, useCart } from "@/features/cart/store";
import { useHydrated } from "@/features/hydration";
import { formatGHS as formatPrice } from "@/lib/money";
import styles from "./CartPopup.module.css";

type PanelPos = {
  top: number;
  right: number;
};

function formatCount(n: number) {
  return String(n).padStart(2, "0");
}

/** `stacked` puts a small "Cart" label under the icon (header logo row). */
export function CartPopup({ stacked = false }: { stacked?: boolean }) {
  const [open, setOpen] = useState(false);
  const mounted = useHydrated();
  const lines = useCart((st) => st.lines);
  const removeLine = useCart((st) => st.remove);
  const items = mounted ? lines : [];
  const [pos, setPos] = useState<PanelPos>({ top: 0, right: 16 });
  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const itemCount = cartCount(items);
  const subtotal = cartSubtotal(items);

  useLayoutEffect(() => {
    if (!open) return;

    function updatePosition() {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const panelHeight = panelRef.current?.offsetHeight ?? 420;
      const gap = 12;
      const preferredTop = rect.bottom + gap;
      const maxTop = window.innerHeight - panelHeight - 16;
      const top = Math.max(16, Math.min(preferredTop, maxTop));

      setPos({
        top,
        right: Math.max(16, window.innerWidth - rect.right),
      });
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, lines]);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        panelRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  function close() {
    setOpen(false);
  }


  const popup =
    open && mounted
      ? createPortal(
          <>
            <div className={styles.backdrop} aria-hidden onClick={close} />
            <div
              ref={panelRef}
              className={styles.panel}
              id={panelId}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${panelId}-title`}
              style={{ top: pos.top, right: pos.right }}
            >
              <div className={styles.heading}>
                <h2 className={styles.headingTitle} id={`${panelId}-title`}>
                  Shopping Cart{" "}
                  <span className={styles.headingCount}>({formatCount(itemCount)})</span>
                </h2>
              </div>

              <div className={styles.body}>
                {items.length > 0 ? (
                  <div className={styles.items}>
                    {items.map((item) => (
                      <div key={item.key} className={styles.item}>
                        <div className={styles.thumb}>
                          <Image src={item.image} alt="" fill sizes="80px" />
                        </div>
                        <div className={styles.info}>
                          <p className={styles.title}>
                            {item.name} <small>· {item.variantLabel}</small>
                          </p>
                          <div className={styles.meta}>
                            <span className={styles.qty}>{item.quantity} x</span>
                            <span className={styles.price}>{formatPrice(item.unitPrice)}</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          className={styles.remove}
                          aria-label={`Remove ${item.name}`}
                          onClick={() => removeLine(item.key)}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={styles.empty}>Your cart is empty.</p>
                )}

                <div className={styles.divider} />

                <div className={styles.subtotal}>
                  <span className={styles.subtotalLabel}>Sub-Total:</span>
                  <span className={styles.subtotalValue}>{formatPrice(subtotal)}</span>
                </div>

                <div className={styles.actions}>
                  <Link href="/checkout" className={styles.checkout} onClick={close}>
                    Checkout now
                    <ArrowRight size={20} aria-hidden />
                  </Link>
                  <Link href="/cart" className={styles.viewCart} onClick={close}>
                    View cart
                  </Link>
                </div>
              </div>
            </div>
          </>,
          document.body,
        )
      : null;

  return (
    <div className={styles.wrap}>
      <button
        ref={triggerRef}
        type="button"
        className={`${styles.trigger} ${stacked ? styles.stacked : ""} ${open ? styles.triggerOpen : ""}`}
        aria-label="Shopping cart"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <ShoppingCart size={stacked ? 22 : 26} strokeWidth={stacked ? 1.8 : 1.6} aria-hidden />
        {itemCount > 0 && <span className={styles.badge}>{itemCount}</span>}
        {stacked ? <span className={styles.stackLabel}>Cart</span> : <span className={styles.triggerLabel}>Cart</span>}
      </button>
      {popup}
    </div>
  );
}
