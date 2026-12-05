"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Boxes,
  Inbox,
  LayoutDashboard,
  Package,
  RefreshCcw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  TicketPercent,
  Users,
} from "lucide-react";
import s from "./admin.module.css";

type Counts = { orders: number; swaps: number; lowStock: number; reviews: number; messages: number };

const SECTIONS = [
  {
    title: "Sell",
    links: [
      { href: "/admin", label: "Dashboard", Icon: LayoutDashboard, exact: true },
      { href: "/admin/orders", label: "Orders", Icon: ShoppingBag, count: "orders" },
      { href: "/admin/swaps", label: "Swaps & trade-ins", Icon: RefreshCcw, count: "swaps" },
      { href: "/admin/customers", label: "Customers", Icon: Users },
      { href: "/admin/messages", label: "Messages", Icon: Inbox, count: "messages" },
    ],
  },
  {
    title: "Catalogue",
    links: [
      { href: "/admin/products", label: "Products", Icon: Package },
      { href: "/admin/inventory", label: "Inventory", Icon: Boxes, count: "lowStock" },
      { href: "/admin/reviews", label: "Reviews", Icon: Star, count: "reviews" },
    ],
  },
  {
    title: "Marketing & admin",
    links: [
      { href: "/admin/marketing", label: "Coupons & subscribers", Icon: TicketPercent },
      { href: "/admin/users", label: "Team & users", Icon: ShieldCheck },
      { href: "/admin/settings", label: "Settings", Icon: Settings },
      { href: "/admin/activity", label: "Activity log", Icon: Activity },
    ],
  },
] as const;

export function AdminNav({ counts }: { counts: Counts }) {
  const pathname = usePathname();
  return (
    <>
      {SECTIONS.map((section) => (
        <div key={section.title}>
          <p className={s.navSection}>{section.title}</p>
          {section.links.map((l) => {
            const active = "exact" in l && l.exact ? pathname === l.href : pathname.startsWith(l.href);
            const count = "count" in l ? counts[l.count] : 0;
            return (
              <Link key={l.href} href={l.href} className={`${s.navLink} ${active ? s.navLinkActive : ""}`} aria-current={active ? "page" : undefined}>
                <l.Icon size={18} aria-hidden /> {l.label}
                {count > 0 && <span className={s.navCount}>{count}</span>}
              </Link>
            );
          })}
        </div>
      ))}
    </>
  );
}
