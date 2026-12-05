import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Newsletter } from "@/components/layout/Newsletter";

/** Storefront chrome shared by every customer-facing page. */
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main">
        {children}
        <Newsletter />
      </main>
      <Footer />
    </>
  );
}
