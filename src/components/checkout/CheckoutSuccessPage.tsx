import Link from "next/link";
import { ArrowRight, Check, ChevronRight, Home } from "lucide-react";
import { formatGHS } from "@/lib/money";
import type { Order } from "@/lib/types";
import { branchFor } from "@/lib/store-info";
import styles from "./CheckoutSuccessPage.module.css";

const PAYMENT_COPY: Record<Order["payment"]["method"], string> = {
  momo: "Mobile Money",
  card: "Card",
  cod: "Pay on delivery / pickup",
  bank: "Bank transfer",
};

export function CheckoutSuccessPage({ order }: { order: Order }) {
  const paid = order.payment.status === "paid";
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
        <div className={styles.panel}>
          <div className={styles.iconWrap} aria-hidden>
            <span className={styles.iconRing} />
            <span className={styles.icon}>
              <Check size={40} strokeWidth={2.75} />
            </span>
          </div>

          <h1>Your order is successfully placed</h1>
          <p>
            Order <strong>{order.number}</strong> · {formatGHS(order.total)} ·{" "}
            {PAYMENT_COPY[order.payment.method]} {paid ? "(paid)" : "(payment pending)"}
          </p>
          <p>
            {order.delivery.method === "pickup"
              ? `Pick up at ${branchFor(order.delivery.branch).place}. We'll call ${order.customer.phone} when it's ready.`
              : `Our rider will bring it to ${order.delivery.city ?? order.delivery.region}. When it's handed to the rider, we'll send the delivery fee to ${order.customer.phone} by SMS and WhatsApp${order.customer.email ? " and by email" : ""}. You pay the rider when it arrives.`}
            {order.payment.method === "bank" && " Bank details have been sent by SMS — use your order number as the reference."}
          </p>

          <div className={styles.actions}>
            <Link href="/shop" className={styles.primary}>
              Continue shopping
              <ArrowRight size={20} strokeWidth={2} aria-hidden />
            </Link>
            <Link href={`/track-order?order=${order.number}`} className={styles.secondary}>
              Track order
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
