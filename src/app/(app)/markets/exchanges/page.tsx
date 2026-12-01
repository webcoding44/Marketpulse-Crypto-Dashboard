import type { Metadata } from "next";
import { ExchangeErrorView, ExchangeListExplorer } from "@/features/exchanges/exchange-explorer";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import { getExchanges } from "@/lib/coingecko/exchange-service";
import type { ExchangeListItem } from "@/lib/coingecko/exchange-types";

export const metadata: Metadata = { title: "Spot Exchanges" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function integer(value: string | string[] | undefined, fallback: number) {
  const parsed = typeof value === "string" ? Number(value) : fallback;
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const query = await searchParams;
  const page = Math.min(integer(query.page, 1), 10_000);
  const requestedSize = integer(query.per_page, 50);
  const perPage = [25, 50, 100, 250].includes(requestedSize) ? requestedSize : 50;
  let rows: ExchangeListItem[];
  try {
    rows = await getExchanges({ page, perPage });
  } catch (error) {
    const message = error instanceof CoinGeckoApiError ? error.message : "Exchange data is temporarily unavailable.";
    return <ExchangeErrorView message={message} retryHref="/markets/exchanges" />;
  }
  return <ExchangeListExplorer rows={rows} page={page} perPage={perPage} />;
}
