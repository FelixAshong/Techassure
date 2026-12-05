import type { Metadata, Viewport } from "next";
import { Caveat, DM_Sans, Oswald } from "next/font/google";
import { QuickViewProvider } from "@/components/product/QuickViewProvider";
import { RegisterSW } from "@/components/pwa/RegisterSW";
import { Toaster } from "@/components/ui/Toaster";
import { StoreHydrator } from "@/features/hydration";
import { STORE } from "@/lib/store-info";
import "./globals.css";

const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"],
});

/** Hand-lettered accents (hero note, "Better Faster Smarter"), as on the shop's flyers. */
const script = Caveat({
  subsets: ["latin"],
  variable: "--font-script",
  weight: ["600", "700"],
});

/** Tall condensed figures for big sale numbers ("40% OFF"). */
const display = Oswald({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    default: "techassure — Phones, Laptops & Accessories in Accra",
    template: "%s · techassure",
  },
  description: `${STORE.tagline} Brand new & UK used iPhones, Samsung, MacBooks and accessories. Call ${STORE.phoneDisplay}. ${STORE.address}, ${STORE.city}.`,
  applicationName: "techassure",
  openGraph: { type: "website", siteName: "techassure", locale: "en_GH" },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "techassure",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#0e7fc0",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-GH"
      className={`${sans.variable} ${script.variable} ${display.variable}`}
    >
      <body>
        <QuickViewProvider>{children}</QuickViewProvider>
        <Toaster />
        <StoreHydrator />
        <RegisterSW />
      </body>
    </html>
  );
}
