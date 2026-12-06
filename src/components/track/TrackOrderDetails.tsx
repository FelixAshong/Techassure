import Link from "next/link";
import {
  Check,
  CheckCheck,
  ChevronRight,
  CircleX,
  Handshake,
  Home,
  Notebook,
  Package,
  Store,
  Truck,
} from "lucide-react";
import { formatDateTime } from "@/lib/format";
import { formatGHS } from "@/lib/money";
import { branchFor } from "@/lib/store-info";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@/lib/types";
import styles from "./TrackOrderDetails.module.css";

/** Public, non-sensitive view of an order (matches GET /orders/track). */
export type OrderTrackingView = {
  number: string;
  status: OrderStatus;
  createdAt: string;
  total: number;
  delivery: { method: "pickup" | "delivery"; branch?: string; city?: string; region?: string; riderFee?: number };
  lines: { name: string; variantLabel: string; color?: string; image: string; quantity: number; unitPrice: number }[];
  timeline: { status: OrderStatus; at: string; note?: string }[];
};

const STEP_ORDER: OrderStatus[] = ["pending", "confirmed", "processing", "out_for_delivery", "delivered"];

function stepsFor(order: OrderTrackingView) {
  const pickup = order.delivery.method === "pickup";
  const steps = [
    { key: "pending", label: "Order Placed", icon: Notebook },
    { key: "processing", label: "Packaging", icon: Package },
    pickup
      ? { key: "ready", label: "Ready for Pickup", icon: Store }
      : { key: "out_for_delivery", label: "On The Road", icon: Truck },
    { key: "delivered", label: pickup ? "Collected" : "Delivered", icon: Handshake },
  ];
  const rank = (s: OrderStatus) => (s === "ready" ? 3 : STEP_ORDER.indexOf(s));
  const reached = rank(order.status);
  const currentIdx = Math.max(0, steps.findLastIndex((st) => rank(st.key as OrderStatus) <= reached));
  return {
    steps: steps.map((st, i) => ({
      ...st,
      status: (i < currentIdx || order.status === "delivered" ? "done" : i === currentIdx ? "current" : "upcoming") as
        | "done"
        | "current"
        | "upcoming",
    })),
    currentIndex: currentIdx,
  };
}

export function TrackOrderDetails({ order }: { order: OrderTrackingView }) {
  const { steps, currentIndex } = stepsFor(order);
  const items = order.lines.reduce((n, l) => n + l.quantity, 0);
  const cancelled = order.status === "cancelled";
  const activities = [...order.timeline].reverse();

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <div className={`container ${styles.breadcrumbInner}`}>
          <Link href="/" className={styles.crumb}>
            <Home size={18} />
            Home
          </Link>
          <ChevronRight size={12} />
                    <Link href="/track-order" className={styles.crumb}>
            Track Order
          </Link>
          <ChevronRight size={12} />
          <span className={styles.crumbActive}>Details</span>
        </div>
      </nav>

      <div className={`container ${styles.content}`}>
        <div className={styles.card}>
          <div className={styles.tracking}>
            <div className={styles.heading}>
              <div className={styles.headingMeta}>
                <p className={styles.orderId}>#{order.number}</p>
                <div className={styles.funFact}>
                  <span>{items} {items === 1 ? "Product" : "Products"}</span>
                  <span aria-hidden>•</span>
                  <span>Placed {formatDateTime(order.createdAt)}</span>
                </div>
              </div>
              <p className={styles.price}>{formatGHS(order.total)}</p>
            </div>

            <p className={styles.arrival}>
              <span className={styles.arrivalLabel}>Status: </span>
              <span className={styles.arrivalDate}>
                {ORDER_STATUS_LABEL[order.status]}
                {order.delivery.method === "pickup"
                  ? ` · Pickup at ${branchFor(order.delivery.branch).place}`
                  : order.delivery.city
                    ? ` · Delivery to ${order.delivery.city}`
                    : ""}
              </span>
            </p>
            {order.delivery.method === "delivery" && !cancelled && (
              <p className={styles.arrival}>
                <span className={styles.arrivalLabel}>Delivery fee: </span>
                <span className={styles.arrivalDate}>
                  {order.delivery.riderFee === undefined
                    ? "We'll send it by SMS, WhatsApp and email when your package is handed to our rider."
                    : order.delivery.riderFee
                      ? `${formatGHS(order.delivery.riderFee)}, paid to our rider when it arrives`
                      : "Free"}
                </span>
              </p>
            )}

            {cancelled ? (
              <p className={styles.arrival}><CircleX size={18} /> This order was cancelled. Any payment made has been refunded.</p>
            ) : (
            <div className={styles.progress}>
              <div className={styles.progressTrack} aria-hidden>
                <div
                  className={styles.progressFill}
                  style={{
                    width: `calc(${(currentIndex / (steps.length - 1)) * 100}% )`,
                  }}
                />
                {steps.map((step, index) => (
                  <span
                    key={step.label}
                    className={[
                      styles.dot,
                      step.status === "done" && styles.dotDone,
                      step.status === "current" && styles.dotCurrent,
                      step.status === "upcoming" && styles.dotUpcoming,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    style={{ left: `${(index / (steps.length - 1)) * 100}%` }}
                  >
                    {step.status === "done" ? <Check size={12} strokeWidth={3} /> : null}
                  </span>
                ))}
              </div>

              <div className={styles.steps}>
                {steps.map((step) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={step.label}
                      className={[
                        styles.step,
                        step.status === "upcoming" && styles.stepMuted,
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      <Icon
                        size={32}
                        strokeWidth={1.5}
                        className={
                          step.status === "current"
                            ? styles.stepIconCurrent
                            : step.status === "done"
                              ? styles.stepIconDone
                              : styles.stepIconMuted
                        }
                      />
                      <p>{step.label}</p>
                    </div>
                  );
                })}
              </div>
            </div>
            )}
          </div>

          <div className={styles.activity}>
            <h2>Order Activity</h2>
            <ul className={styles.activityList}>
              {activities.map((item) => {
                const done = item.status === "delivered";
                const Icon = done ? CheckCheck : item.status === "cancelled" ? CircleX : Check;
                return (
                  <li key={item.at + item.status} className={styles.activityItem}>
                    <span
                      className={[
                        styles.activityIcon,
                        done ? styles.activityIconSuccess : styles.activityIconInfo,
                      ].join(" ")}
                    >
                      <Icon size={24} strokeWidth={1.5} />
                    </span>
                    <div className={styles.activityText}>
                      <p>
                        {ORDER_STATUS_LABEL[item.status]}
                        {item.note ? ` — ${item.note}` : ""}
                      </p>
                      <time dateTime={item.at}>{formatDateTime(item.at)}</time>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
