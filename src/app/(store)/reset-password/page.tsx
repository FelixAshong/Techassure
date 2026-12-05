import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/account/PasswordResetForms";

export const metadata: Metadata = { title: "Reset password", robots: { index: false }, referrer: "no-referrer" };

type Props = { searchParams: Promise<{ token?: string }> };

export default async function ResetPasswordRoute({ searchParams }: Props) {
  return <ResetPasswordForm token={(await searchParams).token ?? ""} />;
}
