import Link from "next/link";
import s from "@/components/admin/admin.module.css";
import { DownloadLink, Empty, OrderBadge, PageHead, PaymentBadge } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/format";
import { formatGHS } from "@/lib/money";
import { branchFor } from "@/lib/store-info";
import { ORDER_STATUS_LABEL, ORDER_STATUSES, type OrderStatus } from "@/lib/types";
import { listOrders } from "@/server/services/orders";

export const dynamic = "force-dynamic";
export const metadata = { title: "Orders" };

type Props = { searchParams: Promise<{ status?: string; q?: string }> };

export default async function OrdersPage({ searchParams }: Props) {
  const sp = await searchParams;
  const status = ORDER_STATUSES.includes(sp.status as OrderStatus) ? (sp.status as OrderStatus) : undefined;
  const orders = await listOrders({ status, q: sp.q });
  const qs = (st?: string) => `/admin/orders?${new URLSearchParams({ ...(st ? { status: st } : {}), ...(sp.q ? { q: sp.q } : {}) })}`;

  return (
    <>
      <PageHead
        title="Orders"
        subtitle={`${orders.length} order${orders.length === 1 ? "" : "s"}`}
        actions={
          <>
            <DownloadLink href="/api/v1/admin/export/orders">Export CSV</DownloadLink>
            <Link className={`${s.btn} ${s.btnPrimary}`} href="/admin/orders/new">Record in-store sale</Link>
          </>
        }
      />
      <div className={s.tabs}>
        <Link href={qs()} className={`${s.tab} ${!status ? s.tabActive : ""}`}>All</Link>
        {ORDER_STATUSES.map((st) => (
          <Link key={st} href={qs(st)} className={`${s.tab} ${status === st ? s.tabActive : ""}`}>
            {ORDER_STATUS_LABEL[st]}
          </Link>
        ))}
      </div>
      <section className={s.card}>
        <form className={s.search} style={{ marginBottom: 16 }}>
          {status && <input type="hidden" name="status" value={status} />}
          <input className={s.input} name="q" defaultValue={sp.q} placeholder="Search order #, name or phone" />
          <button className={s.btn}>Search</button>
        </form>
        {orders.length === 0 ? (
          <Empty>No orders match.</Empty>
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Fulfilment</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Placed</th>
                  <th className={s.num}>Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Link href={`/admin/orders/${o.id}`}>{o.number}</Link>
                      {o.channel === "in_store" && <div className={`${s.muted} ${s.small}`}>In store</div>}
                    </td>
                    <td>
                      {o.customer.name}
                      <div className={`${s.muted} ${s.small}`}>{o.customer.phone}</div>
                    </td>
                    <td className={s.small}>{o.lines.map((l) => `${l.quantity}× ${l.name}`).join(", ")}</td>
                    <td className={s.small}>{o.delivery.method === "pickup" ? `Pickup · ${branchFor(o.delivery.branch).city}` : `Delivery · ${o.delivery.city}`}</td>
                    <td>
                      <PaymentBadge status={o.payment.status} />
                      <div className={`${s.muted} ${s.small}`}>{o.payment.method.toUpperCase()}</div>
                    </td>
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
    </>
  );
}
