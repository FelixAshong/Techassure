import s from "@/components/admin/admin.module.css";
import { Empty, PageHead } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/format";
import { currentUser } from "@/server/auth/session";
import { auditLog } from "@/server/services/analytics";

export const dynamic = "force-dynamic";
export const metadata = { title: "Activity log" };

export default async function ActivityPage() {
  const user = await currentUser();
  if (user?.role !== "admin") {
    return (
      <>
        <PageHead title="Activity log" />
        <section className={s.card}>
          <Empty>Only administrators can view the activity log.</Empty>
        </section>
      </>
    );
  }
  const entries = await auditLog();
  return (
    <>
      <PageHead title="Activity log" subtitle="Every staff change to products, stock, orders, swaps and coupons." />
      <section className={s.card}>
        {entries.length === 0 ? (
          <Empty>No staff activity recorded yet.</Empty>
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>When</th>
                  <th>Who</th>
                  <th>Action</th>
                  <th>Target</th>
                  <th>Detail</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e.id}>
                    <td className={`${s.muted} ${s.small}`}>{formatDateTime(e.at)}</td>
                    <td>{e.actor}</td>
                    <td>
                      <code>{e.action}</code>
                    </td>
                    <td className={s.small}>
                      {e.entity} · {e.entityId.slice(0, 18)}
                    </td>
                    <td className={s.small}>{e.detail}</td>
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
