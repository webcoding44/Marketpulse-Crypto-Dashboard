import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PoolDetailView } from "@/features/defi/defi-views";
import { LivePoolDetail } from "@/features/defi/onchain-detail-views";
import { getPool } from "@/lib/mock-data/defi";
import { getPoolDetails, getPoolOhlcv, getPoolTrades } from "@/lib/coingecko/onchain-service";

export const metadata: Metadata = { title: "Pool Details" };

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  if (id.includes("__")) {
    const [networkId, address] = id.split("__", 2);
    if (!networkId || !address) notFound();
    const search = await searchParams;
    const timeframeValue = Array.isArray(search.timeframe) ? search.timeframe[0] : search.timeframe;
    const timeframe = timeframeValue === "hour" || timeframeValue === "minute" ? timeframeValue : "day";
    const aggregateValue = Number(Array.isArray(search.aggregate) ? search.aggregate[0] : search.aggregate) || 1;
    const allowed = timeframe === "day" ? [1] : timeframe === "hour" ? [1, 4, 12] : [1, 5, 15];
    const aggregate = allowed.includes(aggregateValue) ? aggregateValue : 1;
    const [poolResult, ohlcvResult, tradesResult] = await Promise.allSettled([
      getPoolDetails(networkId, address), getPoolOhlcv(networkId, address, timeframe, aggregate), getPoolTrades(networkId, address),
    ]);
    if (poolResult.status === "rejected") throw poolResult.reason;
    if (!poolResult.value) notFound();
    return <LivePoolDetail pool={poolResult.value} points={ohlcvResult.status === "fulfilled" ? ohlcvResult.value : []} trades={tradesResult.status === "fulfilled" ? tradesResult.value : []} timeframe={timeframe} aggregate={aggregate} ohlcvUnavailable={ohlcvResult.status === "rejected"} tradesUnavailable={tradesResult.status === "rejected"} />;
  }
  const item = getPool(id);
  if (!item) notFound();
  return <PoolDetailView pool={item} />;
}
