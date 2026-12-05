import Link from "next/link";
import { notFound } from "next/navigation";
import s from "@/components/admin/admin.module.css";
import { Badge, Empty, OrderBadge, PageHead, Stat, SwapBadge } from "@/components/admin/ui";
import { formatDate, formatDateTime } from "@/lib/format";
import { formatGHS, sumMoney } from "@/lib/money";
import { db } from "@/server/db/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Customer" };

type Props = { params: Promise<{ key: string }> };
const norm = (p?: string) => (p ?? "").replace(/^\+233/, "0");

/** Customer 360: registered account (by id) or guest (by "guest:<phone>"). */
export default async function CustomerPage({ params }: Props) {
  const key = decodeURIComponent((await params).key);
  const data = await db();
  const account = key.startsWith("guest:") ? undefined : data.users.find((u) => u.id === key);
  const phone = account?.phone ?? (key.startsWith("guest:") ? key.slice(6) : undefined);

  const orders = data.orders.filter((o) => (account && o.userId === account.id) || (!o.userId && phone && norm(o.customer.phone) === norm(phone)));
  const swaps = data.swaps.filter((w) => (account && w.userId === account.id) || (phone && norm(w.customer.phone) === norm(phone)));
  const reviews = account ? data.reviews.filter((r) => r.userId === account.id) : [];
  if (!account && orders.length === 0) notFound();

  const name = account?.name ?? orders[0].customer.name;
  const email = account?.email ?? orders.find((o) => o.customer.email)?.customer.email;
  const spent = sumMoney(orders.filter((o) => o.status !== "cancelled").map((o) => o.total));

  return (
    <>
      <PageHead
        title={name}
        subtitle={
          <>
            {account ? <Badge tone="brand">Account</Badge> : <Badge tone="neutral">Guest</Badge>} {email} {phone && `· ${phone}`}
          </>
        }
        actions={
          <>
            {phone && <a className={s.btn} href={`tel:${phone}`}>Call</a>}
            {phone && (
              <a className={s.btn} href={`https://wa.me/${phone.replace(/^0/, "233").replace(/^\+/, "")}`} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            )}
            <Link className={s.btn} href="/admin/customers">← Customers</Link>
          </>
        }
      />
      <div className={s.grid}>
        <div className={s.grid4}>
          <Stat label="Lifetime spend" value={formatGHS(spent)} />
          <Stat label="Orders" value={orders.length} />
          <Stat label="Swap requests" value={swaps.length} />
          <Stat label="Customer since" value={formatDate(account?.createdAt ?? orders.at(-1)!.createdAt)} />
        </div>
        <section className={s.card}>
          <div className={s.cardHead}>
            <h2>Orders</h2>
          </div>
          {orders.length === 0 ? (
            <Empty>No orders.</Empty>
          ) : (
            <div className={s.tableWrap}>
              <table className={s.table}>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>
                        <Link href={`/admin/orders/${o.id}`}>{o.number}</Link>
                      </td>
                      <td className={s.small}>{o.lines.map((l) => `${l.quantity}× ${l.name}`).join(", ")}</td>
                      <td>
                        <OrderBadge status={o.status} />
                      </td>
                      <td className={`${s.muted} ${s.small}`}>{formatDateTime(o.createdAt)}</td>
                      <td className={s.num}>{formatGHS(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <div className={s.grid2}>
          <section className={s.card}>
            <div className={s.cardHead}>
              <h2>Swap requests</h2>
            </div>
            {swaps.length === 0 ? (
              <Empty>None.</Empty>
            ) : (
              <ul style={{ listStyle: "none", display: "grid", gap: 8 }}>
                {swaps.map((w) => (
                  <li key={w.id} className={s.cellFlex} style={{ justifyContent: "space-between" }}>
                    <Link href={`/admin/swaps?status=${w.status}`}>
                      {w.number} · {w.device.model}
                    </Link>
                    <SwapBadge status={w.status} />
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className={s.card}>
            <div className={s.cardHead}>
              <h2>Reviews</h2>
            </div>
            {reviews.length === 0 ? (
              <Empty>None.</Empty>
            ) : (
              <ul style={{ listStyle: "none", display: "grid", gap: 8 }}>
                {reviews.map((r) => (
                  <li key={r.id}>
                    {"★".repeat(r.rating)} {r.title} <Badge tone={r.status === "approved" ? "good" : r.status === "pending" ? "warn" : "bad"}>{r.status}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
