import type { Metadata } from "next";
import { CheckoutPage } from "@/components/checkout/CheckoutPage";
import { currentUser } from "@/server/auth/session";
import { getSettings } from "@/server/services/settings";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutRoute() {
  const [user, settings] = await Promise.all([currentUser(), getSettings()]);
  return (
    <CheckoutPage
      delivery={settings.delivery}
      defaults={user ? { name: user.name, email: user.email, phone: user.phone ?? "" } : undefined}
    />
  );
}
