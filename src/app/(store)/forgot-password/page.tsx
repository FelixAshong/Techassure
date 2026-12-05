import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/account/PasswordResetForms";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };

export default function ForgotPasswordRoute() {
  return <ForgotPasswordForm />;
}
