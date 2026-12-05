import type { Metadata } from "next";
import { AuthForm } from "@/components/account/AuthForm";

export const metadata: Metadata = { title: "Create account", robots: { index: false } };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function RegisterRoute({ searchParams }: Props) {
  return <AuthForm mode="register" next={(await searchParams).next} />;
}
