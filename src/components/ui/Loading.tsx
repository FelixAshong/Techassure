/** Lightweight skeleton shown while a route segment streams in. */
export function Loading({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="container section" style={{ display: "grid", gap: 12 }}>
      <span className="sr-only">{label}…</span>
      {[60, 90, 75, 85].map((w, i) => (
        <div key={i} style={{ height: 18, width: `${w}%`, borderRadius: 8, background: "linear-gradient(90deg,#eef0f6,#f7f8fc,#eef0f6)", backgroundSize: "200% 100%", animation: "ta-shimmer 1.2s infinite" }} />
      ))}
    </div>
  );
}
