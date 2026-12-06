import Image from "next/image";
import Link from "next/link";
import s from "@/components/admin/admin.module.css";
import { Badge, Empty, PageHead } from "@/components/admin/ui";
import { formatGHS } from "@/lib/money";
import { leadImage, primaryVariant, totalStock } from "@/lib/product";
import { CATEGORIES, CONDITIONS, type CategorySlug } from "@/lib/types";
import { queryProducts } from "@/server/services/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Products" };

type Props = { searchParams: Promise<{ q?: string; category?: string; status?: string }> };

export default async function ProductsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const category = CATEGORIES.some((c) => c.slug === sp.category) ? (sp.category as CategorySlug) : undefined;
  const products = (await queryProducts({ q: sp.q, category, includeInactive: true, sort: "newest" })).filter(
    (p) => !sp.status || p.status === sp.status,
  );

  return (
    <>
      <PageHead
        title="Products"
        subtitle={`${products.length} products`}
        actions={<Link className={`${s.btn} ${s.btnPrimary}`} href="/admin/products/new">New product</Link>}
      />
      <section className={s.card}>
        <form className={s.search} style={{ marginBottom: 16, flexWrap: "wrap" }}>
          <input className={s.input} name="q" defaultValue={sp.q} placeholder="Search name, brand, tag" />
          <select className={s.select} name="category" defaultValue={category ?? ""} style={{ width: 200 }}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <select className={s.select} name="status" defaultValue={sp.status ?? ""} style={{ width: 160 }}>
            <option value="">Any status</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
          <button className={s.btn}>Filter</button>
        </form>
        {products.length === 0 ? (
          <Empty>No products match.</Empty>
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Condition</th>
                  <th>Status</th>
                  <th className={s.num}>From</th>
                  <th className={s.num}>Stock</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const stock = totalStock(p);
                  return (
                    <tr key={p.id}>
                      <td>
                        <div className={s.cellFlex}>
                          <Image className={s.thumb} src={leadImage(p)} alt="" width={40} height={40} />
                          <div>
                            <Link href={`/admin/products/${p.id}`}>{p.name}</Link>
                            <div className={`${s.muted} ${s.small}`}>
                              {p.brand} · {p.variants.length} variant{p.variants.length > 1 ? "s" : ""}
                              {p.featured ? " · ★ featured" : ""}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{CATEGORIES.find((c) => c.slug === p.category)?.short}</td>
                      <td>{CONDITIONS[p.condition]}</td>
                      <td>
                        <Badge tone={p.status === "active" ? "good" : p.status === "draft" ? "warn" : "neutral"}>{p.status}</Badge>
                      </td>
                      <td className={s.num}>{formatGHS(primaryVariant(p).price)}</td>
                      <td className={s.num}>
                        <span className={stock === 0 ? s.down : stock <= 3 ? s.muted : undefined}>{stock}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
