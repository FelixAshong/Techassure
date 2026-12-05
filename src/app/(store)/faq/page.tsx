import type { Metadata } from "next";
import Link from "next/link";
import s from "@/components/content/Content.module.css";
import { STORE } from "@/lib/store-info";

export const metadata: Metadata = { title: "FAQ", description: "Answers about UK used phones, swaps, payment, delivery and warranty at techassure." };

const FAQ: { q: string; a: React.ReactNode }[] = [
  { q: "What does “UK used” mean?", a: "Pre-owned devices sourced from the UK, inspected and graded by us before sale. They come with a 3-month warranty and battery health of 85% or more unless stated." },
  { q: "How does swapping work?", a: <>Get an instant estimate on our <Link href="/swap">Swap page</Link>, then bring your device for a free 10-minute inspection. We confirm the final offer and you top up the difference.</> },
  { q: "Which payment methods do you accept?", a: "MTN MoMo, Telecel Cash, AT Money, Visa/Mastercard, bank transfer, and cash or MoMo when you pick up or receive your order." },
  { q: "Do you deliver outside Accra?", a: <>Yes — by courier to all regions, usually within 1–3 working days. See <Link href="/policies/delivery">delivery &amp; pickup</Link>.</> },
  { q: "Can I inspect a phone before paying?", a: "Yes. Choose store pickup and pay on collection, and you can check the device in front of us first." },
  { q: "Are iPhones eSIM or physical SIM?", a: "iPhone 17 series and iPhone Air are eSIM-only and work with MTN, Telecel and AT eSIM. Each product page lists the SIM type." },
  { q: "How do I track my order?", a: <>Use <Link href="/track-order">Track Order</Link> with your order number and the phone number you used at checkout.</> },
  { q: "What if my device develops a fault?", a: <>Bring it back within 7 days for a repair, replacement or refund. Warranty covers longer-term faults — see <Link href="/policies/warranty-returns">warranty &amp; returns</Link>.</> },
];

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.filter((f) => typeof f.a === "string").map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <article className={`container ${s.page}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className={s.wrap}>
        <header>
          <p className={s.eyebrow}>Help centre</p>
          <h1 className={s.title}>Frequently asked questions</h1>
          <p className={s.lead}>
            Still stuck? <Link href="/contact">Send us a message</Link> or WhatsApp {STORE.phoneDisplay}.
          </p>
        </header>
        <div className={s.faq}>
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </article>
  );
}
