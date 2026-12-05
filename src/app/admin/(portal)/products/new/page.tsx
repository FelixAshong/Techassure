import Link from "next/link";
import { ProductForm } from "@/components/admin/ProductForm";
import s from "@/components/admin/admin.module.css";
import { PageHead } from "@/components/admin/ui";
import { currentUser } from "@/server/auth/session";
import { imageLibrary } from "@/server/services/media";

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  const user = await currentUser();
  return (
    <>
      <PageHead title="New product" actions={<Link className={s.btn} href="/admin/products">Cancel</Link>} />
      <ProductForm imageLibrary={await imageLibrary()} canEdit={user?.role === "admin"} />
    </>
  );
}
