import Link from "next/link";
import s from "@/components/admin/admin.module.css";
import { Badge, DownloadLink, Empty, PageHead } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";
import { formatGHS } from "@/lib/money";
import { listCustomers } from "@/server/services/users";

export const dynamic = "force-dynamic";
export const metadata = { title: "Customers" };

export default async function CustomersPage() {
  const customers = await listCustomers();
  return (
    <>
      <PageHead
        title="Customers"
        subtitle={`${customers.length} customers (registered accounts + guest checkouts by phone)`}
        actions={<DownloadLink href="/api/v1/admin/export/customers">Export CSV</DownloadLink>}
      />
      <section className={s.card}>
        {customers.length === 0 ? (
          <Empty>No customers yet.</Empty>
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Type</th>
                  <th className={s.num}>Orders</th>
                  <th className={s.num}>Lifetime spend</th>
                  <th>Last order</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <Link href={`/admin/customers/${encodeURIComponent(c.id)}`}>{c.name}</Link>
                    </td>
                    <td className={s.small}>
                      {c.phone}
                      {c.email && <div className={s.muted}>{c.email}</div>}
                    </td>
                    <td>{c.id.startsWith("guest:") ? <Badge tone="neutral">Guest</Badge> : <Badge tone="brand">Account</Badge>}</td>
                    <td className={s.num}>{c.orderCount}</td>
                    <td className={s.num}>{formatGHS(c.totalSpent)}</td>
                    <td className={s.muted}>{c.lastOrderAt ? formatDate(c.lastOrderAt) : "—"}</td>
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
