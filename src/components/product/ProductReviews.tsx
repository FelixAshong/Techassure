"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";
import { api, ApiError } from "@/features/api";
import { useSession } from "@/features/auth/session";
import form from "@/components/ui/Form.module.css";
import { formatDate } from "@/lib/format";
import type { Review } from "@/lib/types";

type PublicReview = Omit<Review, "userId">;

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span aria-label={`${value} out of 5 stars`} style={{ display: "inline-flex" }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={size} fill={i < value ? "#EBC80C" : "none"} color="#EBC80C" aria-hidden />
      ))}
    </span>
  );
}

export function ProductReviews({ slug, reviews }: { slug: string; reviews: PublicReview[] }) {
  const { user, load } = useSession();
  const [rating, setRating] = useState(0);
  const [state, setState] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    void load();
  }, [load]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const formEl = e.currentTarget;
    setPending(true);
    try {
      await api(`/products/${slug}/reviews`, { json: { rating, title: fd.get("title"), body: fd.get("body") } });
      setState({ ok: true, text: "Thanks! Your review will appear once our team has checked it." });
      formEl.reset();
      setRating(0);
    } catch (err) {
      setState({ ok: false, text: err instanceof ApiError ? err.message : "Couldn't send your review" });
    } finally {
      setPending(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: 24 }}>
      {reviews.length === 0 ? (
        <p style={{ color: "var(--text-muted)" }}>No reviews yet — be the first to share your experience.</p>
      ) : (
        <ul style={{ listStyle: "none", display: "grid", gap: 16 }}>
          {reviews.map((r) => (
            <li key={r.id} style={{ borderBottom: "1px solid var(--border)", paddingBottom: 16 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <Stars value={r.rating} />
                <strong>{r.title}</strong>
              </div>
              <p style={{ margin: "6px 0" }}>{r.body}</p>
              <small style={{ color: "var(--text-muted)", display: "flex", gap: 8, alignItems: "center" }}>
                {r.name} · {formatDate(r.createdAt)}
                {r.verified && (
                  <span style={{ color: "#047857", display: "inline-flex", gap: 4, alignItems: "center" }}>
                    <BadgeCheck size={14} /> Verified purchase
                  </span>
                )}
              </small>
            </li>
          ))}
        </ul>
      )}

      {user ? (
        <form method="post" onSubmit={onSubmit} className={form.card} style={{ display: "grid", gap: 12 }}>
          <h3 style={{ fontSize: 16 }}>Write a review</h3>
          <div role="radiogroup" aria-label="Your rating" style={{ display: "flex", gap: 4 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
                onClick={() => setRating(n)}
                style={{ border: 0, background: "none", cursor: "pointer", padding: 2 }}
              >
                <Star size={26} fill={n <= rating ? "#EBC80C" : "none"} color="#EBC80C" />
              </button>
            ))}
          </div>
          <label className={form.field}>
            <span className={form.label}>Title</span>
            <input className={form.input} name="title" required minLength={3} maxLength={80} />
          </label>
          <label className={form.field}>
            <span className={form.label}>Your review</span>
            <textarea className={form.textarea} name="body" required minLength={10} maxLength={1500} />
          </label>
          {state && <p className={state.ok ? form.success : form.alert} role="status">{state.text}</p>}
          <button className="btn btn-primary" disabled={pending || rating === 0} style={{ justifySelf: "start" }}>
            {pending ? "Sending…" : "Submit review"}
          </button>
        </form>
      ) : (
        <p>
          <Link href={`/login?next=/product/${slug}`}>Sign in</Link> to write a review.
        </p>
      )}
    </div>
  );
}
