import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronDown, ChevronUp, Clock, Mail, Phone, ShieldCheck } from "lucide-react";
import {
  FacebookIcon,
  InstagramIcon,
  SnapchatIcon,
  TikTokIcon,
  WhatsAppIcon,
  XIcon,
} from "@/components/icons/SocialIcons";
import { STORE } from "@/lib/store-info";
import { CATEGORIES } from "@/lib/types";
import styles from "./Footer.module.css";

const SOCIALS = [
  { name: "Instagram", href: STORE.socials.instagram, Icon: InstagramIcon },
  { name: "TikTok", href: STORE.socials.tiktok, Icon: TikTokIcon },
  { name: "Snapchat", href: STORE.socials.snapchat, Icon: SnapchatIcon },
  { name: "Facebook", href: STORE.socials.facebook, Icon: FacebookIcon },
  { name: "X", href: STORE.socials.x, Icon: XIcon },
].filter((s) => s.href !== "#");

const COLUMNS = [
  {
    title: "Shop",
    links: [
      ...CATEGORIES.map((c) => ({ label: c.name, href: `/shop?category=${c.slug}` })),
      { label: "UK used", href: "/shop?condition=uk-used" },
      { label: "Deals", href: "/shop?deals=1" },
    ],
  },
  {
    title: "Customer care",
    links: [
      { label: "Track order", href: "/track-order" },
      { label: "Swap & sell", href: "/swap" },
      { label: "Returns & warranty", href: "/policies/warranty-returns" },
      { label: "Delivery & pickup", href: "/policies/delivery" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact us", href: "/contact" },
    ],
  },
];

/** A link column: always open on wider screens, a tap-to-open row on phones (CSS only). */
function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className={styles.col}>
      <summary>
        <h2>{title}</h2>
        <ChevronDown size={18} aria-hidden />
      </summary>
      {children}
    </details>
  );
}

/** Design 01 "Night Navy": a "Back to top" bar, four columns on night navy, legal and payments below. */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <a href="#top" className={styles.top}>
        <ChevronUp size={16} aria-hidden /> Back to top
      </a>

      <div className={`container ${styles.cols}`}>
        <div className={styles.brand}>
          <Link href="/" aria-label="techassure home">
            <Image src="/images/logo-wordmark.png" alt="techassure" width={150} height={35} />
          </Link>
          <p className={styles.slogan}>{STORE.slogan}</p>
          <p>{STORE.tagline}</p>
          <p className={styles.contact}>
            <a href={`tel:${STORE.phoneE164}`}>
              <Phone size={15} aria-hidden /> {STORE.phoneDisplay}
            </a>
            <a href={`mailto:${STORE.email}`}>
              <Mail size={15} aria-hidden /> {STORE.email}
            </a>
          </p>
          <div className={styles.socials}>
            {SOCIALS.map(({ name, href, Icon }) => (
              <a key={name} href={href} aria-label={name} target="_blank" rel="noopener noreferrer">
                <Icon size={18} />
              </a>
            ))}
          </div>
          <a href={STORE.whatsapp} target="_blank" rel="noopener noreferrer" className={styles.whatsapp}>
            <WhatsAppIcon size={18} /> Chat on WhatsApp
          </a>
        </div>

        {COLUMNS.map((col) => (
          <Column key={col.title} title={col.title}>
            <ul>
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </Column>
        ))}

        <Column title="Visit us">
          <ul className={styles.branches}>
            {STORE.branches.map((b) => (
              <li key={b.city}>
                <strong>{b.city}</strong>
                <span>{b.place}</span>
                <small>{b.note}</small>
              </li>
            ))}
            <li className={styles.hours}>
              <Clock size={15} aria-hidden /> {STORE.hours}
            </li>
            <li>
              <a href={STORE.mapsUrl} target="_blank" rel="noopener noreferrer">
                Search &ldquo;{STORE.mapsSearch}&rdquo; on Google Maps, Uber, Bolt or Yango
              </a>
            </li>
          </ul>
        </Column>
      </div>

      <div className={styles.bottom}>
        <div className={`container ${styles.legal}`}>
          <p>
            © {new Date().getFullYear()} {STORE.name}. All rights reserved.{" "}
            <Link href="/policies/privacy">Privacy</Link> · <Link href="/policies/terms">Terms of sale</Link>
          </p>
          <div className={styles.pay}>
            <ShieldCheck size={16} aria-hidden /> Secure shopping
            {STORE.payment.networks.map((n) => (
              <Image key={n.name} src={n.logo} alt={n.name} title={n.name} width={32} height={32} />
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
