import Link from "next/link";
import s from "@/components/admin/admin.module.css";
import { StockCell } from "@/components/admin/StockCell";
import { PageHead } from "@/components/admin/ui";
import { formatGHS, multiplyMoney } from "@/lib/money";
import { queryProducts } from "@/server/services/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Inventory" };

type Props = { searchParams: Promise<{ low?: string }> };

export default async function InventoryPage({ searchParams }: Props) {
  const lowOnly = (await searchParams).low === "1";
  const rows = (await queryProducts({ sort: "newest" })).flatMap((p) =>
    p.variants.map((v) => ({ p, v })).filter(({ v }) => !lowOnly || v.stock <= 2),
  );

  return (
    <>
      <PageHead
        title="Inventory"
        subtitle={`${rows.length} SKUs · units ${rows.reduce((n, r) => n + r.v.stock, 0)}`}
        actions={
          <Link className={s.btn} href={lowOnly ? "/admin/inventory" : "/admin/inventory?low=1"}>
            {lowOnly ? "Show all" : "Low stock only"}
          </Link>
        }
      />
      <section className={s.card}>
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product</th>
                <th>Option</th>
                <th className={s.num}>Price</th>
                <th className={s.num}>Stock value</th>
                <th className={s.num}>On hand</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ p, v }) => (
                <tr key={v.id}>
                  <td className={`${s.muted} ${s.small}`}>{v.sku}</td>
                  <td>
                    <Link href={`/admin/products/${p.id}`}>{p.name}</Link>
                  </td>
                  <td>{v.label}</td>
                  <td className={s.num}>{formatGHS(v.price)}</td>
                  <td className={s.num}>{formatGHS(multiplyMoney(v.price, v.stock))}</td>
                  <td className={s.num}>
                    <StockCell productId={p.id} variantId={v.id} stock={v.stock} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
