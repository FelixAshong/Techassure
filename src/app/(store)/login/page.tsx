import type { Metadata } from "next";
import { AuthForm } from "@/components/account/AuthForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function LoginRoute({ searchParams }: Props) {
  return <AuthForm mode="login" next={(await searchParams).next} />;
}
