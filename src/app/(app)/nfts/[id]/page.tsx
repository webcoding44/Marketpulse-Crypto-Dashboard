import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NftCollectionDetailView, NftErrorView } from "@/features/nfts/nft-explorer";
import { getNftCollectionDetails } from "@/lib/coingecko/nft-service";
import { CoinGeckoApiError } from "@/lib/coingecko/client";

export const metadata: Metadata = { title: "NFT Collection" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let detail: Awaited<ReturnType<typeof getNftCollectionDetails>> | undefined;
  let errorMessage: string | undefined;
  try {
    detail = await getNftCollectionDetails(id);
  } catch (error) {
    if (error instanceof CoinGeckoApiError && error.status === 404) notFound();
    errorMessage = error instanceof CoinGeckoApiError ? error.message : "This NFT collection could not be loaded.";
  }
  return detail ? <NftCollectionDetailView detail={detail} /> : <NftErrorView message={errorMessage ?? "This NFT collection could not be loaded."} retryHref={`/nfts/${encodeURIComponent(id)}`} />;
}
