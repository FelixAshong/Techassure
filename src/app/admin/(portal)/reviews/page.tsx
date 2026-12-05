import Link from "next/link";
import { ActionButton } from "@/components/admin/ActionButton";
import s from "@/components/admin/admin.module.css";
import { Badge, Empty, PageHead } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/format";
import { listReviews } from "@/server/services/reviews";
import { setReviewStatus } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reviews" };

type Props = { searchParams: Promise<{ status?: string }> };
const TABS = ["pending", "approved", "rejected"] as const;

export default async function ReviewsPage({ searchParams }: Props) {
  const st = (await searchParams).status;
  const status = TABS.includes(st as (typeof TABS)[number]) ? (st as (typeof TABS)[number]) : "pending";
  const reviews = await listReviews(status);

  return (
    <>
      <PageHead title="Reviews" subtitle="Customer reviews appear on product pages only after approval. Ratings update automatically." />
      <div className={s.tabs}>
        {TABS.map((t) => (
          <Link key={t} href={`/admin/reviews?status=${t}`} className={`${s.tab} ${status === t ? s.tabActive : ""}`}>
            {t[0].toUpperCase() + t.slice(1)}
          </Link>
        ))}
      </div>
      {reviews.length === 0 ? (
        <section className={s.card}>
          <Empty>No {status} reviews.</Empty>
        </section>
      ) : (
        <div className={s.grid2}>
          {reviews.map((r) => (
            <section key={r.id} className={s.card}>
              <div className={s.cardHead}>
                <h2>
                  {"★".repeat(r.rating)}
                  {"☆".repeat(5 - r.rating)} {r.title}
                </h2>
                {r.verified ? <Badge tone="good">Verified purchase</Badge> : <Badge tone="neutral">Unverified</Badge>}
              </div>
              <p style={{ marginBottom: 12 }}>{r.body}</p>
              <p className={`${s.muted} ${s.small}`} style={{ marginBottom: 12 }}>
                {r.name} on <Link href={`/admin/products/${r.productId}`}>{r.productName}</Link> · {formatDateTime(r.createdAt)}
              </p>
              <div className={s.actions}>
                {r.status !== "approved" && (
                  <ActionButton tone="primary" action={setReviewStatus.bind(null, r.id, "approved")}>Approve</ActionButton>
                )}
                {r.status !== "rejected" && (
                  <ActionButton tone="danger" action={setReviewStatus.bind(null, r.id, "rejected")}>Reject</ActionButton>
                )}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
