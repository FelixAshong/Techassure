import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, MapPin, RefreshCcw, ShieldCheck } from "lucide-react";
import s from "@/components/content/Content.module.css";
import { STORE } from "@/lib/store-info";

export const metadata: Metadata = {
  title: "About us",
  description: "techassure — phones, laptops and accessories at UPSA, Accra. We swap, buy and sell.",
};

const POINTS = [
  { Icon: BadgeCheck, title: "Tested before sale", text: "Every UK used device is inspected and graded — battery, screen, cameras, Face ID and network." },
  { Icon: RefreshCcw, title: "Swap & upgrade", text: "Trade in your old phone or laptop towards a new one and top up the difference." },
  { Icon: ShieldCheck, title: "Warranty included", text: "1 year on everything, brand new and UK used, plus a 7-day fault return." },
  { Icon: MapPin, title: "Right on campus", text: `Visit us at ${STORE.address} — inspect before you pay.` },
];

export default function AboutPage() {
  return (
    <article className={`container ${s.page}`}>
      <div className={s.wrap}>
        <header>
          <p className={s.eyebrow}>About techassure</p>
          <h1 className={s.title}>Phones, laptops &amp; accessories you can trust</h1>
          <p className={s.lead}>
            We help students and professionals around UPSA and across Accra get great devices — brand new or carefully
            inspected UK used — and make upgrading easy with straightforward swaps.
          </p>
        </header>
        <div className={s.grid}>
          {POINTS.map(({ Icon, title, text }) => (
            <div key={title} className={s.tile}>
              <Icon size={24} color="var(--purple)" aria-hidden />
              <strong>{title}</strong>
              <span>{text}</span>
            </div>
          ))}
        </div>
        <div className={s.prose}>
          <h2>Visit or call</h2>
          <p>
            {STORE.address}, {STORE.city} · {STORE.hours}
            <br />
            Call / WhatsApp <a href={`tel:${STORE.phoneE164}`}>{STORE.phoneDisplay}</a>
          </p>
          <p>
            <Link href="/shop" className="btn btn-primary">Shop now</Link>{" "}
            <Link href="/swap" className="btn btn-soft">Get a swap estimate</Link>
          </p>
        </div>
      </div>
    </article>
  );
}
