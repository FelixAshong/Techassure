"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Shared error boundary UI. Logs the digest so it can be matched to server logs. */
export function ErrorState({ error, reset, home = "/" }: { error: Error & { digest?: string }; reset: () => void; home?: string }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="container section" style={{ maxWidth: 560, textAlign: "center", display: "grid", gap: 16, justifyItems: "center" }}>
      <h1 className="section-title">Something went wrong</h1>
      <p style={{ color: "var(--text-muted, #5b647a)" }}>
        Sorry — that didn&apos;t load. Please try again{error.digest ? ` (ref ${error.digest})` : ""}.
      </p>
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" className="btn btn-primary" onClick={reset}>Try again</button>
        <Link href={home} className="btn btn-soft">Go back</Link>
      </div>
    </section>
  );
}
