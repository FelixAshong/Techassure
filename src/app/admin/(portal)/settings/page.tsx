import { SettingsForm } from "@/components/admin/SettingsForm";
import { PageHead } from "@/components/admin/ui";
import { currentUser } from "@/server/auth/session";
import { getSettings } from "@/server/services/settings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const [settings, user] = await Promise.all([getSettings(), currentUser()]);
  return (
    <>
      <PageHead title="Settings" subtitle="Changes apply to checkout and the website immediately." />
      <SettingsForm settings={settings} canEdit={user?.role === "admin"} />
    </>
  );
}
