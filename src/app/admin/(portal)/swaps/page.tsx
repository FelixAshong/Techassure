import Link from "next/link";
import s from "@/components/admin/admin.module.css";
import { SwapEditor } from "@/components/admin/SwapEditor";
import { Empty, PageHead, SwapBadge } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/format";
import { formatGHS } from "@/lib/money";
import { GRADE_INFO } from "@/lib/trade-in";
import { SWAP_STATUSES, type SwapStatus } from "@/lib/types";
import { db } from "@/server/db/store";
import { listSwaps } from "@/server/services/swaps";

export const dynamic = "force-dynamic";
export const metadata = { title: "Swaps & trade-ins" };

type Props = { searchParams: Promise<{ status?: string }> };

export default async function SwapsPage({ searchParams }: Props) {
  const st = (await searchParams).status;
  const status = SWAP_STATUSES.includes(st as SwapStatus) ? (st as SwapStatus) : undefined;
  const swaps = await listSwaps(status);
  const { products } = await db();

  return (
    <>
      <PageHead title="Swaps & trade-ins" subtitle="Inspect, quote and close customer trade-in requests." />
      <div className={s.tabs}>
        <Link href="/admin/swaps" className={`${s.tab} ${!status ? s.tabActive : ""}`}>All</Link>
        {SWAP_STATUSES.map((x) => (
          <Link key={x} href={`/admin/swaps?status=${x}`} className={`${s.tab} ${status === x ? s.tabActive : ""}`}>
            {x[0].toUpperCase() + x.slice(1)}
          </Link>
        ))}
      </div>
      {swaps.length === 0 ? (
        <section className={s.card}>
          <Empty>No swap requests.</Empty>
        </section>
      ) : (
        <div className={s.grid2}>
          {swaps.map((w) => {
            const target = products.find((p) => p.id === w.targetProductId);
            return (
              <section key={w.id} className={s.card}>
                <div className={s.cardHead}>
                  <h2>
                    {w.number} · {w.type === "swap" ? "Swap" : "Sell"}
                  </h2>
                  <SwapBadge status={w.status} />
                </div>
                <dl className={s.dl} style={{ marginBottom: 14 }}>
                  <dt>Customer</dt>
                  <dd>
                    {w.customer.name} · <a href={`tel:${w.customer.phone}`}>{w.customer.phone}</a>
                  </dd>
                  <dt>Device</dt>
                  <dd>
                    {w.device.model} {w.device.storage} · {GRADE_INFO[w.device.grade].label}
                    {w.device.batteryHealth ? ` · battery ${w.device.batteryHealth}%` : ""}
                    {Object.values(w.device.options ?? {}).map((answer) => ` · ${answer}`)}
                  </dd>
                  {w.device.issues.length > 0 && (
                    <>
                      <dt>Issues</dt>
                      <dd>{w.device.issues.join(", ")}</dd>
                    </>
                  )}
                  <dt>Estimate</dt>
                  <dd>{w.estimate.max ? `${formatGHS(w.estimate.min)} – ${formatGHS(w.estimate.max)}` : "Manual quote"}</dd>
                  {target && (
                    <>
                      <dt>Wants</dt>
                      <dd>
                        <Link href={`/admin/products/${target.id}`}>{target.name}</Link>
                      </dd>
                    </>
                  )}
                  {w.device.notes && (
                    <>
                      <dt>Notes</dt>
                      <dd>{w.device.notes}</dd>
                    </>
                  )}
                  <dt>Received</dt>
                  <dd className={s.muted}>{formatDateTime(w.createdAt)}</dd>
                </dl>
                <SwapEditor swap={w} />
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
