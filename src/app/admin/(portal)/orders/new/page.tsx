import Link from "next/link";
import { InStoreSaleForm } from "@/components/admin/InStoreSaleForm";
import s from "@/components/admin/admin.module.css";
import { PageHead } from "@/components/admin/ui";
import { queryProducts } from "@/server/services/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Record in-store sale" };

export default async function NewSalePage() {
  return (
    <>
      <PageHead
        title="Record in-store sale"
        subtitle="Walk-in purchases at the counter — keeps stock, revenue and customer history accurate."
        actions={<Link className={s.btn} href="/admin/orders">Cancel</Link>}
      />
      <InStoreSaleForm products={await queryProducts({ sort: "newest" })} />
    </>
  );
}
