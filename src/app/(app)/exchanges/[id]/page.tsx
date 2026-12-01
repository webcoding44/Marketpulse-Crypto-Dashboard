import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExchangeErrorView, ExchangeProfileView } from "@/features/exchanges/exchange-explorer";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import { getExchangeDetails, getExchangeVolumeChart } from "@/lib/coingecko/exchange-service";
import type { ExchangeVolumeChartPoint } from "@/lib/coingecko/exchange-types";

export const metadata: Metadata = { title: "Exchange Details" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [detailsResult, volumeResult] = await Promise.allSettled([
    getExchangeDetails(id),
    getExchangeVolumeChart(id, 7),
  ]);
  if (detailsResult.status === "rejected") {
    const error: unknown = detailsResult.reason;
    if (error instanceof CoinGeckoApiError && error.status === 404) notFound();
    const message = error instanceof CoinGeckoApiError ? error.message : "Exchange details are temporarily unavailable.";
    return <ExchangeErrorView message={message} retryHref="/markets/exchanges" />;
  }
  const volumePoints: ExchangeVolumeChartPoint[] = volumeResult.status === "fulfilled" ? volumeResult.value : [];
  return <ExchangeProfileView exchangeId={id} exchange={detailsResult.value} volumeDays={7} volumePoints={volumePoints} volumeError={volumeResult.status === "rejected"} />;
}
