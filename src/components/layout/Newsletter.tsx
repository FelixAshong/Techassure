"use client";

import { FormEvent, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, CircleCheck } from "lucide-react";
import { api, ApiError } from "@/features/api";
import { STORE } from "@/lib/store-info";
import styles from "./Newsletter.module.css";

/** Set in this browser after a sign-up, so the band stops asking the same visitor again. */
const SUBSCRIBED_KEY = "techassure:newsletter";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const noSubscribe = () => () => {};
/** True in a browser that has signed up before; false on the server, so the first paint is the form. */
const useIsSubscriber = () =>
  useSyncExternalStore(noSubscribe, () => Boolean(localStorage.getItem(SUBSCRIBED_KEY)), () => false);

function emailProblem(value: string): string | null {
  if (!value.trim()) return "Enter your email address";
  if (!EMAIL_RE.test(value.trim())) return "Enter an email address like name@example.com";
  return null;
}

/**
 * Sign-up band above the footer on the home page (flow from Baymard, GOV.UK and WCAG guidance):
 * - idle: the form, with one line saying what we'll send;
 * - errors: shown under the field, which gets focus, and the typed email is kept;
 * - success: the form is replaced by a confirmation with a next step, and focus moves to it;
 * - later visits from that browser: a "you're on the list" band with our socials instead of the form.
 * The server answers the same way whether or not the email was already on the list,
 * so the band never reveals who has subscribed.
 */
export function Newsletter() {
  const [joined, setJoined] = useState(false);
  const subscriber = useIsSubscriber();
  const view = joined ? "done" : subscriber ? "member" : "form";
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const doneHeading = useRef<HTMLHeadingElement>(null);
  const errorId = useId();

  useEffect(() => {
    if (view === "done") doneHeading.current?.focus();
  }, [view]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = input.current?.value ?? "";
    const problem = emailProblem(email);
    if (problem) {
      setError(problem);
      input.current?.focus();
      return;
    }
    setPending(true);
    setError(null);
    try {
      await api("/newsletter", { json: { email: email.trim() } });
      localStorage.setItem(SUBSCRIBED_KEY, "1");
      setJoined(true);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.status === 429
            ? "Too many tries. Please wait a minute and try again."
            : err.message
          : "We couldn't reach the server. Check your connection and try again.",
      );
      input.current?.focus();
    } finally {
      setPending(false);
    }
  }

  if (view !== "form") {
    const justJoined = view === "done";
    return (
      <section className={styles.section} aria-labelledby="newsletter-title">
        <div className={`container ${styles.inner}`}>
          <CircleCheck className={styles.tick} size={40} strokeWidth={1.75} aria-hidden />
          <h2 id="newsletter-title" ref={doneHeading} tabIndex={-1}>
            {justJoined ? "You're on the list" : "You're on our list"}
          </h2>
          <p>
            {justJoined
              ? "We'll email you when new stock lands and flash deals go live."
              : "New stock and flash deals come straight to your inbox. For same-day drops, follow us or chat with us."}
          </p>
          <div className={styles.links}>
            {justJoined ? (
              <Link href="/shop?sort=newest" className="btn btn-primary">
                Shop new arrivals <ArrowRight size={18} aria-hidden />
              </Link>
            ) : (
              <>
                <a href={STORE.socials.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  Follow {STORE.instagramHandle}
                </a>
                <a href={STORE.whatsapp} target="_blank" rel="noopener noreferrer" className={styles.ghost}>
                  Chat on WhatsApp
                </a>
              </>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.section} aria-labelledby="newsletter-title">
      <div className={`container ${styles.inner}`}>
        <h2 id="newsletter-title">Get new stock &amp; flash deals first</h2>
        <p>
          {STORE.tagline} Call <a href={`tel:${STORE.phoneE164}`}>{STORE.phoneDisplay}</a>.
        </p>
        {/* method="post" keeps the email out of the address bar if the script hasn't loaded. */}
        <form method="post" className={styles.form} onSubmit={onSubmit} noValidate aria-busy={pending}>
          <input
            ref={input}
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Email address"
            aria-label="Email address"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            onChange={(e) => error && setError(emailProblem(e.target.value))}
          />
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? (
              "Subscribing…"
            ) : (
              <>
                Subscribe <ArrowRight size={20} aria-hidden />
              </>
            )}
          </button>
        </form>
        {error ? (
          <p id={errorId} className={styles.error}>
            {error}
          </p>
        ) : (
          <p className={styles.note}>We&apos;ll only email you about new stock and deals.</p>
        )}
      </div>
    </section>
  );
}
