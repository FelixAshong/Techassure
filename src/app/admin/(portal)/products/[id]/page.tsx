import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import s from "@/components/admin/admin.module.css";
import { PageHead } from "@/components/admin/ui";
import { currentUser } from "@/server/auth/session";
import { getProductById } from "@/server/services/catalog";
import { imageLibrary } from "@/server/services/media";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const p = await getProductById((await params).id);
  return { title: p?.name ?? "Product" };
}

export default async function EditProductPage({ params }: Props) {
  const product = await getProductById((await params).id);
  if (!product) notFound();
  const user = await currentUser();
  return (
    <>
      <PageHead
        title={product.name}
        subtitle={`Last updated ${new Date(product.updatedAt).toLocaleString("en-GH")}`}
        actions={
          <>
            {product.status === "active" && (
              <Link className={s.btn} href={`/product/${product.slug}`} target="_blank">
                View in store
              </Link>
            )}
            <Link className={s.btn} href="/admin/products">← All products</Link>
          </>
        }
      />
      <ProductForm key={product.updatedAt} product={product} imageLibrary={await imageLibrary()} canEdit={user?.role === "admin"} />
    </>
  );
}
