import s from "@/components/admin/admin.module.css";
import { CouponPanel } from "@/components/admin/CouponPanel";
import { DownloadLink, Empty, PageHead } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";
import { currentUser } from "@/server/auth/session";
import { listCoupons, listSubscribers } from "@/server/services/marketing";

export const dynamic = "force-dynamic";
export const metadata = { title: "Coupons & subscribers" };

export default async function MarketingPage() {
  const [coupons, subscribers, user] = await Promise.all([listCoupons(), listSubscribers(), currentUser()]);
  return (
    <>
      <PageHead title="Coupons & subscribers" />
      <div className={s.split}>
        <section className={s.card}>
          <div className={s.cardHead}>
            <h2>Discount codes</h2>
          </div>
          <CouponPanel coupons={coupons} canEdit={user?.role === "admin"} />
        </section>
        <section className={s.card}>
          <div className={s.cardHead}>
            <h2>Newsletter ({subscribers.length})</h2>
            <DownloadLink small href="/api/v1/admin/export/subscribers">Export CSV</DownloadLink>
          </div>
          {subscribers.length === 0 ? (
            <Empty>No subscribers yet.</Empty>
          ) : (
            <ul style={{ listStyle: "none", display: "grid", gap: 8 }}>
              {subscribers.map((x) => (
                <li key={x.email} style={{ display: "flex", justifyContent: "space-between" }}>
                  {x.email} <span className={`${s.muted} ${s.small}`}>{formatDate(x.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
