import type { Metadata } from "next";
import { ExchangeErrorView, ExchangeListExplorer } from "@/features/exchanges/exchange-explorer";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import { getExchanges } from "@/lib/coingecko/exchange-service";
import type { ExchangeListItem } from "@/lib/coingecko/exchange-types";

export const metadata: Metadata = { title: "Top Spot Exchanges" };

export default async function Page() {
  let rows: ExchangeListItem[];
  try {
    rows = await getExchanges({ page: 1, perPage: 25 });
  } catch (error) {
    const message = error instanceof CoinGeckoApiError ? error.message : "Exchange data is temporarily unavailable.";
    return <ExchangeErrorView message={message} retryHref="/exchanges/top" />;
  }
  return <ExchangeListExplorer rows={rows} page={1} perPage={25} />;
}
