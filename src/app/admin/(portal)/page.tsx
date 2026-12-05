import Link from "next/link";
import { AlertTriangle, Banknote, Boxes, RefreshCcw, ShoppingBag, TrendingUp } from "lucide-react";
import s from "@/components/admin/admin.module.css";
import { DownloadLink, Empty, OrderBadge, PageHead, Stat } from "@/components/admin/ui";
import { formatDate, timeAgo } from "@/lib/format";
import { formatGHS } from "@/lib/money";
import { ORDER_STATUS_LABEL, ORDER_STATUSES } from "@/lib/types";
import { dashboardStats } from "@/server/services/analytics";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const d = await dashboardStats(14);
  const max = Math.max(1, ...d.series.map((x) => x.revenue));
  const totalOrders = Object.values(d.statusCounts).reduce((a, b) => a + b, 0) || 1;

  return (
    <>
      <PageHead
        title="Dashboard"
        subtitle={`Last ${d.days} days · updated ${formatDate(new Date().toISOString())}`}
        actions={
          <>
            <DownloadLink href="/api/v1/admin/export/orders">Export orders (CSV)</DownloadLink>
            <Link className={s.btn} href="/admin/products/new">New product</Link>
            <Link className={`${s.btn} ${s.btnPrimary}`} href="/admin/orders/new">Record in-store sale</Link>
          </>
        }
      />

      <div className={s.grid}>
        <div className={s.grid4}>
          <Stat label="Revenue" value={formatGHS(d.revenue)} change={d.revenueChange} icon={<Banknote size={16} />} />
          <Stat label="Orders" value={d.orders} change={d.ordersChange} icon={<ShoppingBag size={16} />} />
          <Stat label="Avg. order value" value={formatGHS(d.avgOrderValue)} icon={<TrendingUp size={16} />} />
          <Stat label="Needs action" value={d.awaitingAction} icon={<AlertTriangle size={16} />} />
          <Stat label="Open swap requests" value={d.openSwaps} icon={<RefreshCcw size={16} />} />
          <Stat label="Inventory value" value={formatGHS(d.inventoryValue)} icon={<Boxes size={16} />} />
        </div>

        <div className={s.split}>
          <section className={s.card}>
            <div className={s.cardHead}>
              <h2>Revenue per day</h2>
              <span className={`${s.muted} ${s.small}`}>excl. cancelled orders</span>
            </div>
            <div className={s.bars} role="img" aria-label="Daily revenue bar chart">
              {d.series.map((x) => (
                <div
                  key={x.day}
                  className={s.bar}
                  style={{ height: `${(x.revenue / max) * 100}%` }}
                  data-tip={`${x.day.slice(5)} · ${formatGHS(x.revenue)} · ${x.orders} orders`}
                />
              ))}
            </div>
            <div className={s.barLabels} aria-hidden>
              {d.series.map((x, i) => (
                <span key={x.day}>{i % 2 === 0 ? x.day.slice(8) : ""}</span>
              ))}
            </div>
          </section>

          <section className={s.card}>
            <div className={s.cardHead}>
              <h2>Order pipeline</h2>
            </div>
            <div className={s.grid}>
              {ORDER_STATUSES.map((st) => (
                <div key={st}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <Link href={`/admin/orders?status=${st}`}>{ORDER_STATUS_LABEL[st]}</Link>
                    <strong>{d.statusCounts[st]}</strong>
                  </div>
                  <div className={s.meter}>
                    <span style={{ width: `${(d.statusCounts[st] / totalOrders) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className={s.grid2}>
          <section className={s.card}>
            <div className={s.cardHead}>
              <h2>Top products</h2>
            </div>
            {d.topProducts.length === 0 ? (
              <Empty>No sales in this period.</Empty>
            ) : (
              <div className={s.tableWrap}>
                <table className={s.table}>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th className={s.num}>Units</th>
                      <th className={s.num}>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.topProducts.map((p) => (
                      <tr key={p.name}>
                        <td>{p.name}</td>
                        <td className={s.num}>{p.units}</td>
                        <td className={s.num}>{formatGHS(p.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className={s.card}>
            <div className={s.cardHead}>
              <h2>Low stock</h2>
              <Link href="/admin/inventory" className={s.small}>Manage inventory →</Link>
            </div>
            {d.lowStock.length === 0 ? (
              <Empty>Everything is well stocked.</Empty>
            ) : (
              <div className={s.tableWrap}>
                <table className={s.table}>
                  <tbody>
                    {d.lowStock.map((v) => (
                      <tr key={v.sku}>
                        <td>
                          <Link href={`/admin/products/${v.productId}`}>{v.name}</Link>
                          <div className={`${s.muted} ${s.small}`}>{v.variant}</div>
                        </td>
                        <td className={s.num}>
                          <span className={v.stock === 0 ? s.down : s.muted}>{v.stock === 0 ? "Sold out" : `${v.stock} left`}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <section className={s.card}>
          <div className={s.cardHead}>
            <h2>Recent orders</h2>
            <Link href="/admin/orders" className={s.small}>All orders →</Link>
          </div>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th>Placed</th>
                  <th className={s.num}>Total</th>
                </tr>
              </thead>
              <tbody>
                {d.recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Link href={`/admin/orders/${o.id}`}>{o.number}</Link>
                    </td>
                    <td>{o.customer.name}</td>
                    <td>
                      <OrderBadge status={o.status} />
                    </td>
                    <td className={s.muted}>{timeAgo(o.createdAt)}</td>
                    <td className={s.num}>{formatGHS(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
