import Image from "next/image";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { FacebookIcon, InstagramIcon, SnapchatIcon, TikTokIcon, XIcon } from "@/components/icons/SocialIcons";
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
    title: "Support",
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

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.cols}`}>
        <div className={styles.brand}>
          <Link href="/" aria-label="techassure home">
            <Image src="/images/logo-wordmark-light.png" alt="techassure" width={136} height={32} />
          </Link>
          <p className={styles.slogan}>{STORE.slogan}</p>
          <p>{STORE.tagline}</p>
          <p>
            <a href={`tel:${STORE.phoneE164}`}>{STORE.phoneDisplay}</a> · <a href={`mailto:${STORE.email}`}>{STORE.email}</a>
          </p>
          <div className={styles.socials}>
            {SOCIALS.map(({ name, href, Icon }) => (
              <a key={name} href={href} aria-label={name} target="_blank" rel="noopener noreferrer">
                <Icon size={18} />
              </a>
            ))}
            <a href={STORE.whatsapp} target="_blank" rel="noopener noreferrer" className={styles.whatsapp}>
              Chat on WhatsApp
            </a>
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h2>{col.title}</h2>
            <ul>
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h2>Visit us</h2>
          <ul>
            {STORE.branches.map((b) => (
              <li key={b.city}>
                <strong>{b.city}</strong>
                <span>{b.place}</span>
                <small>{b.note}</small>
              </li>
            ))}
            <li>{STORE.hours}</li>
            <li>
              <a href={STORE.mapsUrl} target="_blank" rel="noopener noreferrer">
                Search &ldquo;{STORE.mapsSearch}&rdquo; on Google Maps, Uber, Bolt or Yango
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className={`container ${styles.legal}`}>
        <p>
          © {new Date().getFullYear()} {STORE.name}. All rights reserved. ·{" "}
          <Link href="/policies/privacy">Privacy</Link> · <Link href="/policies/terms">Terms of sale</Link>
        </p>
        <div className={styles.pay}>
          <ShieldCheck size={16} aria-hidden /> Secure shopping
          {STORE.payment.networks.map((n) => (
            <Image key={n.name} src={n.logo} alt={n.name} title={n.name} width={30} height={30} />
          ))}
        </div>
      </div>
    </footer>
  );
}
