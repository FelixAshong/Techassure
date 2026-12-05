import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, LogOut } from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";
import s from "@/components/admin/admin.module.css";
import { currentUser } from "@/server/auth/session";
import { db } from "@/server/db/store";
import { signOut } from "../actions";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · techassure admin" }, robots: { index: false } };

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  // Authoritative check (the proxy only does an optimistic cookie check).
  const user = await currentUser();
  if (!user || user.role === "customer") redirect("/admin/login");

  const { orders, swaps, products, reviews, messages } = await db();
  const counts = {
    orders: orders.filter((o) => o.status === "pending" || o.status === "confirmed").length,
    swaps: swaps.filter((x) => x.status === "submitted").length,
    lowStock: products.filter((p) => p.status === "active").flatMap((p) => p.variants).filter((v) => v.stock <= 2).length,
    reviews: reviews.filter((r) => r.status === "pending").length,
    messages: messages.filter((m) => m.status === "new").length,
  };

  return (
    <div className={s.shell}>
      <aside className={s.sidebar}>
        <div className={s.brand}>
          <Image src="/icons/icon-192.png" alt="" width={32} height={32} />
          <div>
            techassure
            <small>Admin portal</small>
          </div>
        </div>
        <AdminNav counts={counts} />
        <div className={s.sidebarFoot}>
          <div>
            <strong style={{ color: "#fff" }}>{user.name}</strong>
            <div className={s.small}>{user.role === "admin" ? "Administrator" : "Staff"}</div>
          </div>
          <Link href="/" target="_blank">
            <ExternalLink size={16} /> View store
          </Link>
          <form action={signOut}>
            <button type="submit">
              <LogOut size={16} /> Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className={s.main}>{children}</main>
    </div>
  );
}
