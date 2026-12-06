"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { deleteProduct, saveProduct } from "@/app/admin/actions";
import { CATEGORIES, CONDITIONS, type Product } from "@/lib/types";
import s from "./admin.module.css";

type VariantRow = { id?: string; label: string; price: string; compareAtPrice: string; stock: string; sku: string };
type SpecRow = { key: string; value: string };

const blankVariant: VariantRow = { label: "", price: "", compareAtPrice: "", stock: "0", sku: "" };

export function ProductForm({ product, imageLibrary, canEdit }: { product?: Product; imageLibrary: string[]; canEdit: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [variants, setVariants] = useState<VariantRow[]>(
    product?.variants.map((v) => ({
      id: v.id,
      label: v.label,
      price: String(v.price),
      compareAtPrice: v.compareAtPrice ? String(v.compareAtPrice) : "",
      stock: String(v.stock),
      sku: v.sku,
    })) ?? [{ ...blankVariant }],
  );
  const [specs, setSpecs] = useState<SpecRow[]>(
    Object.entries(product?.specs ?? {}).map(([key, value]) => ({ key, value })),
  );
  const [picker, setPicker] = useState(false);

  const setVariant = (i: number, patch: Partial<VariantRow>) => setVariants((v) => v.map((row, j) => (j === i ? { ...row, ...patch } : row)));
  const err = (k: string) => errors[k] && <span className={s.error}>{errors[k]}</span>;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const list = (k: string) => String(fd.get(k) ?? "").split(",").map((x) => x.trim()).filter(Boolean);
    const payload = {
      name: fd.get("name"),
      brand: fd.get("brand"),
      category: fd.get("category"),
      condition: fd.get("condition"),
      status: fd.get("status"),
      summary: fd.get("summary"),
      description: fd.get("description"),
      warrantyMonths: fd.get("warrantyMonths"),
      featured: fd.get("featured") === "on",
      images,
      colors: list("colors"),
      tags: list("tags"),
      specs: Object.fromEntries(specs.filter((r) => r.key.trim()).map((r) => [r.key.trim(), r.value.trim()])),
      variants: variants.map((v) => ({
        id: v.id,
        label: v.label,
        price: v.price,
        compareAtPrice: v.compareAtPrice || undefined,
        stock: v.stock,
        sku: v.sku || undefined,
      })),
    };
    start(async () => {
      const r = await saveProduct(product?.id ?? null, payload);
      setErrors(r.errors ?? {});
      setMsg({ ok: r.ok, text: r.message ?? "" });
      if (r.ok && r.id) {
        router.replace(`/admin/products/${r.id}`);
        router.refresh();
      }
    });
  }

  function onDelete() {
    if (!product || !confirm(`Delete "${product.name}"? Products with order history are archived instead.`)) return;
    start(async () => {
      const r = await deleteProduct(product.id);
      if (r.ok) {
        router.replace("/admin/products");
        router.refresh();
      } else setMsg({ ok: false, text: r.message ?? "Failed" });
    });
  }

  return (
    <form method="post" onSubmit={onSubmit} className={s.split}>
      <fieldset disabled={!canEdit || pending} style={{ border: 0, display: "grid", gap: 16, minWidth: 0 }}>
        <section className={`${s.card} ${s.grid}`}>
          <label className={s.field}>
            <span className={s.label}>Name</span>
            <input className={s.input} name="name" defaultValue={product?.name} required />
            {err("name")}
          </label>
          <label className={s.field}>
            <span className={s.label}>Short summary (cards & search)</span>
            <input className={s.input} name="summary" defaultValue={product?.summary} maxLength={200} />
          </label>
          <label className={s.field}>
            <span className={s.label}>Description (blank line = new paragraph)</span>
            <textarea className={s.textarea} name="description" defaultValue={product?.description} rows={6} />
          </label>
        </section>

        <section className={s.card}>
          <div className={s.cardHead}>
            <h2>Images</h2>
            <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setPicker((p) => !p)}>
              {picker ? "Close library" : "Add from library"}
            </button>
          </div>
          <div className={s.actions}>
            {images.map((src, i) => (
              <div key={src} style={{ position: "relative" }}>
                <Image src={src} alt="" width={88} height={88} className={s.thumb} style={{ width: 88, height: 88 }} />
                <button
                  type="button"
                  aria-label="Remove image"
                  className={`${s.btn} ${s.btnSm}`}
                  style={{ position: "absolute", top: -8, right: -8, padding: "0 6px" }}
                  onClick={() => setImages((im) => im.filter((_, j) => j !== i))}
                >
                  ×
                </button>
                {i === 0 && <div className={s.small} style={{ textAlign: "center" }}>Main</div>}
              </div>
            ))}
            {images.length === 0 && <p className={s.muted}>No images yet.</p>}
          </div>
          {err("images")}
          {picker && (
            <div className={s.actions} style={{ marginTop: 16, maxHeight: 260, overflowY: "auto" }}>
              {imageLibrary
                .filter((src) => !images.includes(src))
                .map((src) => (
                  <button key={src} type="button" title={src} onClick={() => setImages((im) => [...im, src])} style={{ border: "1px solid #e8ebf4", borderRadius: 8, background: "#fff", padding: 4, cursor: "pointer" }}>
                    <Image src={src} alt="" width={64} height={64} style={{ objectFit: "contain" }} />
                  </button>
                ))}
            </div>
          )}
          <p className={`${s.muted} ${s.small}`} style={{ marginTop: 8 }}>
            Library = files in /public/images/products. Direct uploads arrive with the storage integration.
          </p>
        </section>

        <section className={s.card}>
          <div className={s.cardHead}>
            <h2>Variants, pricing &amp; stock</h2>
            <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setVariants((v) => [...v, { ...blankVariant }])}>
              <Plus size={14} /> Add variant
            </button>
          </div>
          <p className={s.muted}>
            One row per combination. Separate options with &ldquo;|&rdquo; or &ldquo;·&rdquo;, in the same order on every row, e.g.{" "}
            <code>256GB | eSIM | Unlocked</code> or <code>128GB | Wi-Fi + Cellular</code>. The product page shows a row of
            choices for each (Storage, SIM, Network, Connectivity).
          </p>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Options (e.g. 256GB | eSIM | Unlocked)</th>
                  <th>Price GH₵</th>
                  <th>Was GH₵</th>
                  <th>Stock</th>
                  <th>SKU</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {variants.map((v, i) => (
                  <tr key={v.id ?? `new-${i}`}>
                    <td>
                      <input className={s.input} value={v.label} onChange={(e) => setVariant(i, { label: e.target.value })} required />
                      {err(`variants.${i}.label`)}
                    </td>
                    <td>
                      <input className={s.input} inputMode="decimal" value={v.price} onChange={(e) => setVariant(i, { price: e.target.value })} required />
                      {err(`variants.${i}.price`)}
                    </td>
                    <td>
                      <input className={s.input} inputMode="decimal" value={v.compareAtPrice} onChange={(e) => setVariant(i, { compareAtPrice: e.target.value })} placeholder="—" />
                    </td>
                    <td>
                      <input className={s.input} inputMode="numeric" value={v.stock} onChange={(e) => setVariant(i, { stock: e.target.value })} />
                    </td>
                    <td>
                      <input className={s.input} value={v.sku} onChange={(e) => setVariant(i, { sku: e.target.value })} placeholder="auto" />
                    </td>
                    <td>
                      <button type="button" className={`${s.btn} ${s.btnSm}`} aria-label="Remove variant" disabled={variants.length === 1} onClick={() => setVariants((rows) => rows.filter((_, j) => j !== i))}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {err("variants")}
        </section>

        <section className={s.card}>
          <div className={s.cardHead}>
            <h2>Specifications</h2>
            <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setSpecs((r) => [...r, { key: "", value: "" }])}>
              <Plus size={14} /> Add spec
            </button>
          </div>
          <div className={s.grid}>
            {specs.map((r, i) => (
              <div key={i} className={s.formGrid} style={{ gridTemplateColumns: "1fr 2fr auto" }}>
                <input className={s.input} placeholder="e.g. Display" value={r.key} onChange={(e) => setSpecs((rows) => rows.map((x, j) => (j === i ? { ...x, key: e.target.value } : x)))} />
                <input className={s.input} placeholder='e.g. 6.9" OLED 120Hz' value={r.value} onChange={(e) => setSpecs((rows) => rows.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
                <button type="button" className={`${s.btn} ${s.btnSm}`} aria-label="Remove spec" onClick={() => setSpecs((rows) => rows.filter((_, j) => j !== i))}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            {specs.length === 0 && <p className={s.muted}>No specifications.</p>}
          </div>
        </section>
      </fieldset>

      <fieldset disabled={!canEdit || pending} style={{ border: 0, display: "grid", gap: 16, minWidth: 0 }}>
        <section className={`${s.card} ${s.grid}`}>
          <label className={s.field}>
            <span className={s.label}>Status</span>
            <select className={s.select} name="status" defaultValue={product?.status ?? "draft"}>
              <option value="active">Active (visible in store)</option>
              <option value="draft">Draft (hidden)</option>
              <option value="archived">Archived</option>
            </select>
          </label>
          <label className={s.check}>
            <input type="checkbox" name="featured" defaultChecked={product?.featured} /> Feature on home page
          </label>
          <label className={s.field}>
            <span className={s.label}>Category</span>
            <select className={s.select} name="category" defaultValue={product?.category ?? "phones"}>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className={s.field}>
            <span className={s.label}>Condition</span>
            <select className={s.select} name="condition" defaultValue={product?.condition ?? "new"}>
              {Object.entries(CONDITIONS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className={s.field}>
            <span className={s.label}>Brand</span>
            <input className={s.input} name="brand" defaultValue={product?.brand} required />
            {err("brand")}
          </label>
          <label className={s.field}>
            <span className={s.label}>Colours (comma separated)</span>
            <input className={s.input} name="colors" defaultValue={product?.colors.join(", ")} />
          </label>
          <label className={s.field}>
            <span className={s.label}>Search tags (comma separated)</span>
            <input className={s.input} name="tags" defaultValue={product?.tags.join(", ")} />
          </label>
          <label className={s.field}>
            <span className={s.label}>Warranty (months)</span>
            <input className={s.input} name="warrantyMonths" inputMode="numeric" defaultValue={product?.warrantyMonths ?? 12} />
          </label>
        </section>

        {msg && <p className={msg.ok ? s.notice : s.alert} role="status">{msg.text}</p>}
        {canEdit ? (
          <div className={s.actions}>
            <button className={`${s.btn} ${s.btnPrimary}`}>{pending ? "Saving…" : product ? "Save changes" : "Create product"}</button>
            {product && (
              <button type="button" className={`${s.btn} ${s.btnDanger}`} onClick={onDelete}>
                Delete
              </button>
            )}
          </div>
        ) : (
          <p className={s.muted}>Only administrators can edit products. You can adjust stock on the Inventory page.</p>
        )}
      </fieldset>
    </form>
  );
}
