import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ImageGuard } from "@/components/layout/ImageGuard";

/** Storefront chrome shared by every customer-facing page. */
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ImageGuard />
      <Header />
      <main id="main">
        {children}
      </main>
      <Footer />
    </>
  );
}
