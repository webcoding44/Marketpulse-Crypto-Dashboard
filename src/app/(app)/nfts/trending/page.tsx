import type { Metadata } from "next";
import { TrendingNftsView, NftErrorView } from "@/features/nfts/nft-explorer";
import { getTrendingNfts } from "@/lib/coingecko/nft-service";
import { CoinGeckoApiError } from "@/lib/coingecko/client";

export const metadata: Metadata = { title: "Trending Collections" };

export default async function Page() {
  let items = [] as Awaited<ReturnType<typeof getTrendingNfts>>;
  let errorMessage: string | undefined;
  try {
    items = await getTrendingNfts();
  } catch (error) {
    errorMessage = error instanceof CoinGeckoApiError ? error.message : "Trending NFT data is temporarily unavailable.";
  }
  return errorMessage ? <NftErrorView message={errorMessage} retryHref="/nfts/trending" /> : <TrendingNftsView items={items} />;
}
