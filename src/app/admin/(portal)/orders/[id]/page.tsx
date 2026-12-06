import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderActions } from "@/components/admin/OrderActions";
import s from "@/components/admin/admin.module.css";
import { OrderBadge, PageHead, PaymentBadge } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/format";
import { formatGHS, multiplyMoney } from "@/lib/money";
import { deliveryFeeFor } from "@/lib/pricing";
import { branchFor } from "@/lib/store-info";
import { ORDER_STATUS_LABEL } from "@/lib/types";
import { db } from "@/server/db/store";
import { ORDER_TRANSITIONS } from "@/server/services/orders";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const o = (await db()).orders.find((x) => x.id === id);
  return { title: o ? `Order ${o.number}` : "Order" };
}

export default async function OrderDetailPage({ params }: Props) {
  const { id } = await params;
  const data = await db();
  const order = data.orders.find((o) => o.id === id);
  if (!order) notFound();
  const d = order.delivery;
  const riderOrder = d.method === "delivery" && order.channel !== "in_store";
  const suggestedRiderFee = deliveryFeeFor("delivery", d.region, order.subtotal - order.discount, data.settings.delivery).fee;

  return (
    <>
      <PageHead
        title={`Order ${order.number}`}
        subtitle={
          <>
            Placed {formatDateTime(order.createdAt)} · <OrderBadge status={order.status} /> <PaymentBadge status={order.payment.status} />
          </>
        }
        actions={<Link className={s.btn} href="/admin/orders">← All orders</Link>}
      />
      <div className={s.split}>
        <div className={s.grid}>
          <section className={s.card}>
            <div className={s.cardHead}>
              <h2>Items</h2>
            </div>
            <div className={s.tableWrap}>
              <table className={s.table}>
                <tbody>
                  {order.lines.map((l) => (
                    <tr key={l.variantId + (l.color ?? "")}>
                      <td>
                        <div className={s.cellFlex}>
                          <Image className={s.thumb} src={l.image} alt="" width={40} height={40} />
                          <div>
                            <Link href={`/admin/products/${l.productId}`}>{l.name}</Link>
                            <div className={`${s.muted} ${s.small}`}>
                              {l.variantLabel}
                              {l.color ? ` · ${l.color}` : ""}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className={s.num}>
                        {l.quantity} × {formatGHS(l.unitPrice)}
                      </td>
                      <td className={s.num}>{formatGHS(multiplyMoney(l.unitPrice, l.quantity))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <dl className={s.dl} style={{ marginTop: 16, justifyContent: "end" }}>
              <dt>Subtotal</dt>
              <dd className={s.num}>{formatGHS(order.subtotal)}</dd>
              {order.discount > 0 && (
                <>
                  <dt>Discount {order.couponCode && `(${order.couponCode})`}</dt>
                  <dd className={s.num}>−{formatGHS(order.discount)}</dd>
                </>
              )}
              <dt>{d.method === "pickup" ? "Pickup" : "Delivery"}</dt>
              <dd className={s.num}>{order.deliveryFee ? formatGHS(order.deliveryFee) : riderOrder ? "Paid to rider" : "Free"}</dd>
              <dt>
                <strong>Total</strong>
              </dt>
              <dd className={s.num}>
                <strong>{formatGHS(order.total)}</strong>
              </dd>
            </dl>
          </section>

          <div className={s.grid2}>
            <section className={s.card}>
              <div className={s.cardHead}>
                <h2>Customer</h2>
              </div>
              <dl className={s.dl}>
                <dt>Name</dt>
                <dd>{order.customer.name}</dd>
                <dt>Phone</dt>
                <dd>
                  <a href={`tel:${order.customer.phone}`}>{order.customer.phone}</a> ·{" "}
                  <a href={`https://wa.me/${order.customer.phone.replace(/^0/, "233").replace(/^\+/, "")}`} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                </dd>
                {order.customer.email && (
                  <>
                    <dt>Email</dt>
                    <dd>{order.customer.email}</dd>
                  </>
                )}
                <dt>Account</dt>
                <dd>{order.userId ? "Registered" : "Guest"}</dd>
              </dl>
            </section>
            <section className={s.card}>
              <div className={s.cardHead}>
                <h2>Fulfilment &amp; payment</h2>
              </div>
              <dl className={s.dl}>
                <dt>Method</dt>
                <dd>{d.method === "pickup" ? `Store pickup (${branchFor(d.branch).city})` : "Delivery"}</dd>
                {d.method === "delivery" && (
                  <>
                    <dt>Address</dt>
                    <dd>
                      {d.address}
                      <br />
                      {d.city}, {d.region}
                    </dd>
                    {d.houseInfo && (
                      <>
                        <dt>House / gate</dt>
                        <dd>{d.houseInfo}</dd>
                      </>
                    )}
                    {d.altPhone && (
                      <>
                        <dt>Other number</dt>
                        <dd>
                          <a href={`tel:${d.altPhone}`}>{d.altPhone}</a>
                        </dd>
                      </>
                    )}
                    {d.riderNote && (
                      <>
                        <dt>Note for rider</dt>
                        <dd>{d.riderNote}</dd>
                      </>
                    )}
                    {riderOrder && (
                      <>
                        <dt>Rider fee</dt>
                        <dd>{d.riderFee === undefined ? "Not sent yet (set it when you mark it out for delivery)" : `${formatGHS(d.riderFee)} · sent to customer`}</dd>
                      </>
                    )}
                  </>
                )}
                <dt>Payment</dt>
                <dd>
                  {order.payment.method.toUpperCase()}
                  {order.payment.momoNetwork ? ` · ${order.payment.momoNetwork}` : ""}
                </dd>
                {order.payment.reference && (
                  <>
                    <dt>Reference</dt>
                    <dd>{order.payment.reference}</dd>
                  </>
                )}
                {order.notes && (
                  <>
                    <dt>Notes</dt>
                    <dd>{order.notes}</dd>
                  </>
                )}
              </dl>
            </section>
          </div>

          <section className={s.card}>
            <div className={s.cardHead}>
              <h2>Timeline</h2>
            </div>
            <ol className={s.timeline}>
              {[...order.timeline].reverse().map((e, i) => (
                <li key={i}>
                  <strong>{ORDER_STATUS_LABEL[e.status]}</strong>
                  {e.note && ` — ${e.note}`}
                  <div className={`${s.muted} ${s.small}`}>
                    {formatDateTime(e.at)}
                    {e.by ? ` · ${e.by}` : ""}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className={s.noPrint}>
          <OrderActions
            orderId={order.id}
            next={ORDER_TRANSITIONS[order.status]}
            payment={order.payment.status}
            reference={order.payment.reference}
            riderFee={riderOrder ? (d.riderFee ?? suggestedRiderFee) : undefined}
          />
        </div>
      </div>
    </>
  );
}
