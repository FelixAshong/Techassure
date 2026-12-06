"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { recordSale } from "@/app/admin/actions";
import { formatGHS, multiplyMoney, sumMoney } from "@/lib/money";
import { leadImage } from "@/lib/product";
import type { Product } from "@/lib/types";
import s from "./admin.module.css";

type Line = { productId: string; variantId: string; color?: string; quantity: number };

export function InStoreSaleForm({ products }: { products: Product[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [query, setQuery] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const matches = query.trim()
    ? products.filter((p) => `${p.name} ${p.brand} ${p.variants.map((v) => v.sku).join(" ")}`.toLowerCase().includes(query.toLowerCase())).slice(0, 8)
    : [];

  const priced = lines.map((l) => {
    const p = byId.get(l.productId)!;
    const v = p.variants.find((x) => x.id === l.variantId)!;
    return { ...l, p, v };
  });
  const subtotal = sumMoney(priced.map((l) => multiplyMoney(l.v.price, l.quantity)));

  function add(p: Product) {
    const v = p.variants.find((x) => x.stock > 0);
    if (!v) return;
    setLines((cur) => [...cur, { productId: p.id, variantId: v.id, color: p.colors[0], quantity: 1 }]);
    setQuery("");
  }
  const update = (i: number, patch: Partial<Line>) => setLines((cur) => cur.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const r = await recordSale({
        customer: { name: fd.get("name"), phone: fd.get("phone"), email: fd.get("email") ?? "" },
        lines,
        payment: { method: fd.get("method"), reference: fd.get("reference") || undefined },
        couponCode: fd.get("coupon") || undefined,
        notes: fd.get("notes") || undefined,
      });
      setErrors(r.errors ?? {});
      setMsg({ ok: r.ok, text: r.message ?? "" });
      if (r.ok && r.id) router.push(`/admin/orders/${r.id}`);
    });
  }
  const err = (k: string) => errors[k] && <span className={s.error}>{errors[k]}</span>;

  return (
    <form method="post" onSubmit={onSubmit} className={s.split}>
      <div className={s.grid}>
        <section className={s.card}>
          <div className={s.cardHead}>
            <h2>Items</h2>
          </div>
          <div style={{ position: "relative", marginBottom: 16 }}>
            <input className={s.input} placeholder="Search product name, brand or SKU…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search products" />
            {matches.length > 0 && (
              <ul className={s.card} style={{ position: "absolute", zIndex: 5, left: 0, right: 0, top: 44, padding: 6, listStyle: "none", boxShadow: "0 12px 32px rgba(18,20,31,.12)" }}>
                {matches.map((p) => {
                  const stock = p.variants.reduce((n, v) => n + v.stock, 0);
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        disabled={stock === 0}
                        onClick={() => add(p)}
                        className={s.cellFlex}
                        style={{ width: "100%", border: 0, background: "none", padding: 8, cursor: stock ? "pointer" : "not-allowed", textAlign: "left", opacity: stock ? 1 : 0.5 }}
                      >
                        <Image className={s.thumb} src={leadImage(p)} alt="" width={40} height={40} />
                        <span style={{ flex: 1 }}>{p.name}</span>
                        <span className={s.small}>{stock ? `${stock} in stock` : "Sold out"}</span>
                        <Plus size={16} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          {priced.length === 0 ? (
            <p className={s.muted}>Search above to add items to this sale.</p>
          ) : (
            <div className={s.tableWrap}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Option</th>
                    <th>Colour</th>
                    <th>Qty</th>
                    <th className={s.num}>Total</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {priced.map((l, i) => (
                    <tr key={i}>
                      <td>{l.p.name}</td>
                      <td>
                        <select className={s.select} value={l.variantId} onChange={(e) => update(i, { variantId: e.target.value, quantity: 1 })}>
                          {l.p.variants.map((v) => (
                            <option key={v.id} value={v.id} disabled={v.stock === 0}>
                              {v.label} — {formatGHS(v.price)} ({v.stock})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        {l.p.colors.length > 0 ? (
                          <select className={s.select} value={l.color} onChange={(e) => update(i, { color: e.target.value })}>
                            {l.p.colors.map((c) => (
                              <option key={c}>{c}</option>
                            ))}
                          </select>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        <input
                          className={`${s.input} ${s.inputSm}`}
                          type="number"
                          min={1}
                          max={Math.min(10, l.v.stock)}
                          value={l.quantity}
                          onChange={(e) => update(i, { quantity: Math.max(1, Math.min(10, Number(e.target.value) || 1)) })}
                          aria-label="Quantity"
                        />
                      </td>
                      <td className={s.num}>{formatGHS(multiplyMoney(l.v.price, l.quantity))}</td>
                      <td>
                        <button type="button" className={`${s.btn} ${s.btnSm}`} aria-label="Remove line" onClick={() => setLines((cur) => cur.filter((_, j) => j !== i))}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {err("lines")}
        </section>
      </div>

      <section className={`${s.card} ${s.grid}`}>
        <h2 style={{ fontSize: 15 }}>Customer &amp; payment</h2>
        <label className={s.field}>
          <span className={s.label}>Customer name</span>
          <input className={s.input} name="name" required />
          {err("customer.name")}
        </label>
        <label className={s.field}>
          <span className={s.label}>Phone</span>
          <input className={s.input} name="phone" type="tel" required placeholder="024 123 4567" />
          {err("customer.phone")}
        </label>
        <label className={s.field}>
          <span className={s.label}>Email (optional)</span>
          <input className={s.input} name="email" type="email" />
        </label>
        <div className={s.formGrid}>
          <label className={s.field}>
            <span className={s.label}>Paid with</span>
            <select className={s.select} name="method" defaultValue="momo">
              <option value="momo">MoMo</option>
              <option value="cod">Cash</option>
              <option value="card">Card (POS)</option>
              <option value="bank">Bank transfer (pending)</option>
            </select>
          </label>
          <label className={s.field}>
            <span className={s.label}>Reference</span>
            <input className={s.input} name="reference" placeholder="MoMo / POS ref" />
          </label>
        </div>
        <label className={s.field}>
          <span className={s.label}>Coupon (optional)</span>
          <input className={s.input} name="coupon" />
        </label>
        <label className={s.field}>
          <span className={s.label}>Notes</span>
          <input className={s.input} name="notes" placeholder="e.g. swapped in iPhone 13 (SW-20014)" />
        </label>
        <dl className={s.dl}>
          <dt>Subtotal</dt>
          <dd className={s.num}>{formatGHS(subtotal)}</dd>
        </dl>
        <p className={`${s.muted} ${s.small}`}>Coupons are applied and stock is deducted when you record the sale.</p>
        {msg && <p className={msg.ok ? s.notice : s.alert} role="status">{msg.text}</p>}
        <button className={`${s.btn} ${s.btnPrimary}`} disabled={pending || lines.length === 0} style={{ justifyContent: "center" }}>
          {pending ? "Recording…" : "Record sale"}
        </button>
      </section>
    </form>
  );
}
