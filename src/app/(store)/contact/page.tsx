import type { Metadata } from "next";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/content/ContactForm";
import s from "@/components/content/Content.module.css";
import { STORE } from "@/lib/store-info";

export const metadata: Metadata = { title: "Contact us", description: `Call, WhatsApp or visit techassure at ${STORE.address}, ${STORE.city}.` };

export default function ContactPage() {
  return (
    <article className={`container ${s.page}`}>
      <div className={s.wrap}>
        <header>
          <p className={s.eyebrow}>Contact</p>
          <h1 className={s.title}>We&apos;re here to help</h1>
          <p className={s.lead}>Questions about a device, an order or a swap? Reach us any of these ways.</p>
        </header>
        <div className={s.grid}>
          <a className={s.tile} href={`tel:${STORE.phoneE164}`}>
            <Phone size={22} color="var(--purple)" aria-hidden />
            <strong>Call</strong>
            <span>{STORE.phoneDisplay}</span>
          </a>
          <a className={s.tile} href={STORE.whatsapp} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={22} color="var(--purple)" aria-hidden />
            <strong>WhatsApp</strong>
            <span>Chat with us</span>
          </a>
          <div className={s.tile}>
            <MapPin size={22} color="var(--purple)" aria-hidden />
            <strong>Visit</strong>
            <span>
              {STORE.branches.map((b) => (
                <span key={b.city} style={{ display: "block" }}>
                  {b.city}: {b.place}
                </span>
              ))}
              <a href={STORE.mapsUrl} target="_blank" rel="noopener noreferrer">
                Find &ldquo;{STORE.mapsSearch}&rdquo; on Google Maps
              </a>
            </span>
          </div>
          <div className={s.tile}>
            <Clock size={22} color="var(--purple)" aria-hidden />
            <strong>Hours</strong>
            <span>{STORE.hours}</span>
          </div>
        </div>
        <ContactForm />
      </div>
    </article>
  );
}
