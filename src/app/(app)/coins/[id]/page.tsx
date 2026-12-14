import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CoinDetailUnavailable, LiveCoinDetailView } from "@/features/markets/live-coin-detail-view";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import { getCoinMarketsWithMetadata } from "@/lib/coingecko/market-service";

export const metadata: Metadata = { title: "Coin Details" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let response: Awaited<ReturnType<typeof getCoinMarketsWithMetadata>>;
  try {
    response = await getCoinMarketsWithMetadata({ ids: [id], perPage: 1, sparkline: false, priceChangePercentage: ["1h", "24h", "7d", "30d"] });
  } catch (error) {
    if (error instanceof CoinGeckoApiError && error.status === 404) notFound();
    const message = error instanceof CoinGeckoApiError ? error.message : "CoinGecko could not provide this asset right now.";
    return <CoinDetailUnavailable message={message} />;
  }
  const coin = response.data[0];
  if (!coin) notFound();
  return <LiveCoinDetailView coin={coin} checkedAt={response.fetchedAt} />;
}
