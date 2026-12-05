"use client";

import { FormEvent, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { api } from "@/features/api";
import { STORE } from "@/lib/store-info";
import styles from "./Newsletter.module.css";

type FormProps = {
  /** Class names let each placement (footer band, home card) keep its own look. */
  className?: string;
  buttonClassName?: string;
  buttonLabel?: React.ReactNode;
  placeholder?: string;
  statusClassName?: string;
};

/** Email sign-up wired to POST /api/v1/newsletter. Works without JS via the form's POST fallback. */
export function NewsletterForm({ className, buttonClassName, buttonLabel = "Subscribe", placeholder = "Email address", statusClassName }: FormProps) {
  const [state, setState] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    setPending(true);
    try {
      const r = await api<{ alreadySubscribed: boolean }>("/newsletter", {
        json: { email: new FormData(formEl).get("email") },
      });
      setState({ tone: "ok", text: r.alreadySubscribed ? "You're already on the list." : "Subscribed! New stock and deals are on the way." });
      formEl.reset();
    } catch (err) {
      setState({ tone: "err", text: (err as Error).message });
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <form method="post" className={className} onSubmit={onSubmit}>
        <input type="email" name="email" placeholder={placeholder} required aria-label="Email address" />
        <button type="submit" className={buttonClassName} disabled={pending}>
          {pending ? "Subscribing…" : buttonLabel}
        </button>
      </form>
      <p role="status" className={statusClassName} data-tone={state?.tone}>
        {state?.text}
      </p>
    </>
  );
}

/** Sign-up band above the footer. The home page has its own sign-up card, so the band is hidden there. */
export function Newsletter() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return (
    <section className={styles.section}>
      <div className={`container ${styles.inner}`}>
        <h2>Get new stock &amp; flash deals first</h2>
        <p>
          {STORE.tagline} Call <a href={`tel:${STORE.phoneE164}`}>{STORE.phoneDisplay}</a>.
        </p>
        <NewsletterForm
          className={styles.form}
          buttonClassName="btn btn-primary"
          statusClassName={styles.status}
          buttonLabel={
            <>
              Subscribe <ArrowRight size={20} />
            </>
          }
        />
      </div>
    </section>
  );
}
