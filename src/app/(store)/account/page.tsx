import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PasswordForm, ProfileForm } from "@/components/account/AccountForms";
import form from "@/components/ui/Form.module.css";
import { formatDate } from "@/lib/format";
import { formatGHS } from "@/lib/money";
import { ORDER_STATUS_LABEL } from "@/lib/types";
import { currentUser } from "@/server/auth/session";
import { ordersForUser } from "@/server/services/orders";
import { swapsForUser } from "@/server/services/swaps";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

const SWAP_LABEL = { submitted: "Received", reviewing: "Under review", quoted: "Offer ready", accepted: "Accepted", rejected: "Declined", completed: "Completed" } as const;

const row = { display: "flex", gap: 16, alignItems: "center", padding: 12, border: "1px solid var(--border)", borderRadius: 12, flexWrap: "wrap" } as const;

export default async function AccountRoute() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/account");
  const [orders, swaps] = await Promise.all([ordersForUser(user.id), swapsForUser(user.id, user.phone)]);

  return (
    <section className="container section" style={{ display: "grid", gap: 24, maxWidth: 960 }}>
      <div className={form.card}>
        <h1 className="section-title">Hi, {user.name.split(" ")[0]}</h1>
        <p style={{ color: "var(--text-muted)" }}>
          {orders.length} order{orders.length === 1 ? "" : "s"} · {swaps.length} swap request{swaps.length === 1 ? "" : "s"}
        </p>
      </div>

      <div className={form.card} id="orders">
        <h2 className="section-title" style={{ fontSize: 20, marginBottom: 16 }}>Your orders</h2>
        {orders.length === 0 ? (
          <p>
            No orders yet. <Link href="/shop">Start shopping →</Link>
          </p>
        ) : (
          <ul style={{ listStyle: "none", display: "grid", gap: 12 }}>
            {orders.map((o) => (
              <li key={o.id} style={row}>
                <Image src={o.lines[0].image} alt="" width={56} height={56} style={{ objectFit: "contain" }} />
                <div style={{ flex: 1, minWidth: 200 }}>
                  <strong>{o.number}</strong> · {formatDate(o.createdAt)}
                  <div style={{ color: "var(--text-muted)", fontSize: 13 }}>{o.lines.map((l) => `${l.quantity}× ${l.name}`).join(", ")}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div>{formatGHS(o.total)}</div>
                  <span className="badge badge-best">{ORDER_STATUS_LABEL[o.status]}</span>
                </div>
                <Link href={`/track-order?order=${o.number}`} className="btn btn-soft">Track</Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={form.card} id="swaps">
        <h2 className="section-title" style={{ fontSize: 20, marginBottom: 16 }}>Swap &amp; trade-in requests</h2>
        {swaps.length === 0 ? (
          <p>
            None yet. <Link href="/swap">Get an instant estimate →</Link>
          </p>
        ) : (
          <ul style={{ listStyle: "none", display: "grid", gap: 12 }}>
            {swaps.map((w) => (
              <li key={w.id} style={row}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <strong>{w.number}</strong> · {w.device.model} {w.device.storage}
                  <div style={{ color: "var(--text-muted)", fontSize: 13 }}>
                    {w.type === "swap" ? "Swap" : "Sell"} · {formatDate(w.createdAt)}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div>
                    {w.quote
                      ? `Offer ${formatGHS(w.quote)}`
                      : w.estimate.max
                        ? `Est. ${formatGHS(w.estimate.min)}–${formatGHS(w.estimate.max)}`
                        : "Awaiting quote"}
                  </div>
                  <span className="badge badge-best">{SWAP_LABEL[w.status]}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={form.card} id="profile" style={{ display: "grid", gap: 24 }}>
        <div>
          <h2 className="section-title" style={{ fontSize: 20, marginBottom: 16 }}>Profile</h2>
          <ProfileForm name={user.name} phone={user.phone} email={user.email} />
        </div>
        <div>
          <h2 className="section-title" style={{ fontSize: 20, marginBottom: 16 }}>Password</h2>
          <PasswordForm />
        </div>
      </div>
    </section>
  );
}
