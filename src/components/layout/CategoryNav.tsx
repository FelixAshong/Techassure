"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AirVent,
  ArrowRight,
  BatteryMedium,
  ChevronDown,
  Gamepad2,
  Headphones,
  Laptop,
  Plug,
  RefreshCcw,
  Smartphone,
  Tablet,
  Tv,
  Watch,
  X,
} from "lucide-react";
import type { CategoryMenu } from "@/server/services/navigation";
import styles from "./CategoryNav.module.css";

/** Category row with icons (header design 10). Categories with stock open a dropdown (menu design 04). */
const NAV = [
  { label: "iPhone", href: "/shop?category=phones&brand=Apple", Icon: Smartphone },
  { label: "Samsung", href: "/shop?category=phones&brand=Samsung", Icon: Smartphone },
  { label: "Laptops", href: "/shop?category=laptops", Icon: Laptop },
  { label: "iPads", href: "/shop?category=tablets", Icon: Tablet },
  { label: "Watches", href: "/shop?category=wearables", Icon: Watch },
  { label: "Sounds", href: "/shop?category=audio", Icon: Headphones },
  { label: "Gaming", href: "/shop?category=gaming", Icon: Gamepad2 },
  { label: "TVs", href: "/shop?category=televisions", Icon: Tv },
  { label: "Air con", href: "/shop?category=air-conditioners", Icon: AirVent },
  { label: "Accessories", href: "/shop?category=accessories", Icon: Plug },
  { label: "UK used", href: "/shop?condition=uk-used", Icon: BatteryMedium },
  { label: "Swap & Sell", href: "/swap", Icon: RefreshCcw },
] as const;

const OPEN_DELAY = 120;
const CLOSE_DELAY = 180;
const ghs = (n: number) => `GHS ${n.toLocaleString("en-GH")}`;

/** Touch screens and narrow windows have no hover: a tap opens the menu instead of navigating. */
const tapMode = () => window.matchMedia("(hover: none), (max-width: 760px)").matches;

export function CategoryNav({ menus }: { menus: Record<string, CategoryMenu> }) {
  // The menu remembers the page it was opened on, so navigating closes it without an effect.
  const pathname = usePathname();
  const [state, setState] = useState<{ label: string; path: string } | null>(null);
  const open = state && state.path === pathname ? state.label : null;
  const setOpen = (label: string | null) => setState(label ? { label, path: pathname } : null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const rootRef = useRef<HTMLElement>(null);
  const panelId = useId();
  const menu = open ? menus[open] : undefined;

  const schedule = (next: string | null, delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(next), delay);
  };
  const close = () => {
    clearTimeout(timer.current);
    setOpen(null);
  };

  // Close on Esc or a click outside the menu.
  useEffect(() => {
    if (!open) return;
    const shut = () => {
      clearTimeout(timer.current);
      setState(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      shut();
      rootRef.current?.querySelector<HTMLAnchorElement>(`a[data-menu="${open}"]`)?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) shut();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <nav ref={rootRef} className={styles.nav} aria-label="Shop" onPointerLeave={(e) => e.pointerType === "mouse" && schedule(null, CLOSE_DELAY)}>
      <div className={`container ${styles.row}`}>
        {NAV.map(({ label, href, Icon }) => {
          const has = Boolean(menus[label]);
          return (
            <Link
              key={href}
              href={href}
              data-menu={has ? label : undefined}
              className={open === label ? styles.on : undefined}
              aria-expanded={has ? open === label : undefined}
              aria-controls={has && open === label ? panelId : undefined}
              onPointerEnter={(e) => e.pointerType === "mouse" && schedule(has ? label : null, open ? 0 : OPEN_DELAY)}
              onClick={(e) => {
                if (has && open !== label && tapMode()) {
                  e.preventDefault();
                  setOpen(label);
                } else close();
              }}
              onKeyDown={(e) => {
                if (has && e.key === "ArrowDown") {
                  e.preventDefault();
                  setOpen(label);
                  requestAnimationFrame(() => document.getElementById(panelId)?.querySelector<HTMLAnchorElement>("a")?.focus());
                }
              }}
            >
              <Icon size={17} aria-hidden /> {label}
              {has && <ChevronDown size={13} className={styles.chev} aria-hidden />}
            </Link>
          );
        })}
      </div>

      {menu && (
        <>
          {/* The scrim sits inside the nav, so moving onto it counts as leaving the menu. */}
          <div
            className={styles.scrim}
            aria-hidden
            onClick={close}
            onPointerEnter={(e) => e.pointerType === "mouse" && schedule(null, CLOSE_DELAY)}
          />
          <div
            id={panelId}
            className={styles.panel}
            role="region"
            aria-label={`${menu.title} menu`}
            onPointerEnter={(e) => e.pointerType === "mouse" && clearTimeout(timer.current)}
          >
            <div className={styles.sheetHead}>
              <strong>{menu.title}</strong>
              <button type="button" onClick={close} aria-label="Close menu">
                <X size={18} />
              </button>
            </div>
            <div className={`container ${styles.cols}`}>
              <div>
                <p className={styles.lab}>By model</p>
                {menu.families.map((f) => (
                  <Link key={f.href} href={f.href} className={styles.link}>
                    {f.label} <span>{f.note}</span>
                  </Link>
                ))}
                <Link href={menu.href} className={styles.all}>
                  Shop all {menu.title} ({menu.total}) <ArrowRight size={15} aria-hidden />
                </Link>
              </div>

              <div>
                <p className={styles.lab}>By condition</p>
                {menu.conditions.map((c) => (
                  <Link key={c.href} href={c.href} className={styles.link}>
                    {c.label} <span>{c.note}</span>
                  </Link>
                ))}
                {menu.refine.links.length > 0 && (
                  <>
                    <p className={`${styles.lab} ${styles.gap}`}>{menu.refine.title}</p>
                    {menu.refine.pills ? (
                      <div className={styles.pills}>
                        {menu.refine.links.map((l) => (
                          <Link key={l.href} href={l.href}>
                            {l.label}
                          </Link>
                        ))}
                      </div>
                    ) : (
                      menu.refine.links.map((l) => (
                        <Link key={l.href} href={l.href} className={styles.link}>
                          {l.label} <span>{l.note}</span>
                        </Link>
                      ))
                    )}
                  </>
                )}
              </div>

              {menu.deal && (
                <Link href={`/product/${menu.deal.slug}`} className={styles.banner}>
                  <b className={styles.mega}>MEGA SALES</b>
                  <strong>{menu.deal.name}</strong>
                  <span className={styles.price}>
                    {menu.deal.was && <s>{ghs(menu.deal.was)}</s>}
                    <b>{ghs(menu.deal.price)}</b>
                  </span>
                  <span className={styles.cta}>
                    Shop the deal <ArrowRight size={14} aria-hidden />
                  </span>
                  <Image src={menu.deal.image} alt="" width={320} height={320} />
                </Link>
              )}
            </div>
          </div>
        </>
      )}
    </nav>
  );
}
