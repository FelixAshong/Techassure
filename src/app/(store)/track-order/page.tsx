import type { Metadata } from "next";
import { TrackOrderPage } from "@/components/track/TrackOrderPage";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Check the status of your techassure order with your order number and phone.",
};

type Props = { searchParams: Promise<{ order?: string }> };

export default async function TrackOrderRoute({ searchParams }: Props) {
  const { order } = await searchParams;
  return <TrackOrderPage initialNumber={order ?? ""} />;
}
