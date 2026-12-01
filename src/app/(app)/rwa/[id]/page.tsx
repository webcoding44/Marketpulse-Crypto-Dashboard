import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RwaDetailUnavailable, RwaDetailView } from "@/features/rwa/rwa-detail";
import { getRwaById, RwaApiError } from "@/lib/coingecko/rwa-service";

export const metadata: Metadata = { title: "RWA Asset Details" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let asset;
  try {
    asset = await getRwaById(id);
  } catch (error) {
    if (error instanceof RwaApiError && error.status === 404) notFound();
    return <RwaDetailUnavailable message={error instanceof RwaApiError ? error.message : "CoinGecko could not provide this asset right now."} />;
  }
  return <RwaDetailView asset={asset} />;
}
