import type { Metadata } from "next";
import { NftOverviewView, NftErrorView } from "@/features/nfts/nft-explorer";
import { getNftCollections, getNftCollectionsWithDetails, getTrendingNfts } from "@/lib/coingecko/nft-service";
import { CoinGeckoApiError } from "@/lib/coingecko/client";

export const metadata: Metadata = { title: "NFT Overview" };

export default async function Page() {
  let trending = [] as Awaited<ReturnType<typeof getTrendingNfts>>;
  let collections = [] as Awaited<ReturnType<typeof getNftCollections>>;
  let featured = [] as Awaited<ReturnType<typeof getNftCollectionsWithDetails>>;
  let errorMessage: string | undefined;
  try {
    [trending, collections] = await Promise.all([
      getTrendingNfts(),
      getNftCollections({ page: 1, perPage: 8, order: "market_cap_usd_desc" }),
    ]);
    featured = await getNftCollectionsWithDetails(trending.slice(0, 3).map((item) => ({
      id: item.id,
      name: item.name,
      symbol: item.symbol,
      asset_platform_id: null,
      contract_address: null,
    })), 3);
  } catch (error) {
    errorMessage = error instanceof CoinGeckoApiError ? error.message : "CoinGecko NFT data is temporarily unavailable.";
  }
  return errorMessage ? <NftErrorView message={errorMessage} retryHref="/nfts" /> : <NftOverviewView trending={trending} featured={featured} collections={collections} />;
}
