import type { ReactNode } from "react";
import { ORDER_STATUS_LABEL, type OrderStatus, type PaymentStatus, type SwapStatus } from "@/lib/types";
import s from "./admin.module.css";

export function PageHead({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <header className={s.pageHead}>
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className={`${s.actions} ${s.noPrint}`}>{actions}</div>}
    </header>
  );
}

type Tone = "neutral" | "info" | "warn" | "good" | "bad" | "brand";
export const Badge = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span className={`${s.badge} ${s[`tone-${tone}`]}`}>{children}</span>
);

const ORDER_TONE: Record<OrderStatus, Tone> = {
  pending: "warn",
  confirmed: "info",
  processing: "brand",
  ready: "brand",
  out_for_delivery: "info",
  delivered: "good",
  cancelled: "bad",
};
export const OrderBadge = ({ status }: { status: OrderStatus }) => <Badge tone={ORDER_TONE[status]}>{ORDER_STATUS_LABEL[status]}</Badge>;

const PAY_TONE: Record<PaymentStatus, Tone> = { pending: "warn", paid: "good", failed: "bad", refunded: "neutral" };
export const PaymentBadge = ({ status }: { status: PaymentStatus }) => (
  <Badge tone={PAY_TONE[status]}>{status[0].toUpperCase() + status.slice(1)}</Badge>
);

const SWAP_TONE: Record<SwapStatus, Tone> = {
  submitted: "warn",
  reviewing: "info",
  quoted: "brand",
  accepted: "good",
  rejected: "bad",
  completed: "neutral",
};
export const SwapBadge = ({ status }: { status: SwapStatus }) => (
  <Badge tone={SWAP_TONE[status]}>{status[0].toUpperCase() + status.slice(1)}</Badge>
);

export function Stat({ label, value, change, icon }: { label: string; value: ReactNode; change?: number | null; icon?: ReactNode }) {
  return (
    <div className={`${s.card} ${s.stat}`}>
      <span className={s.statLabel}>
        {icon}
        {label}
      </span>
      <span className={s.statValue}>{value}</span>
      {change !== undefined && change !== null && (
        <span className={change >= 0 ? s.up : s.down}>
          {change >= 0 ? "▲" : "▼"} {Math.abs(Math.round(change * 100))}% vs previous period
        </span>
      )}
    </div>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => <div className={s.empty}>{children}</div>;

/** File download (CSV export). Must be a real <a download>, not client-side navigation. */
export function DownloadLink({ href, children, small }: { href: string; children: ReactNode; small?: boolean }) {
  return (
    <a className={`${s.btn} ${small ? s.btnSm : ""}`} href={href} download>
      {children}
    </a>
  );
}
