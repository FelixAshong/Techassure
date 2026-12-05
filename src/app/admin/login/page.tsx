import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = { title: "Staff sign in", robots: { index: false } };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function AdminLoginRoute({ searchParams }: Props) {
  return <AdminLoginForm next={(await searchParams).next} />;
}
