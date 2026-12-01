import type { Metadata } from "next";
import { DerivativesErrorView, DerivativesOverview } from "@/features/derivatives/derivatives-live";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import { getDerivatives, getDerivativesTrackingOptions } from "@/lib/coingecko/derivatives-service";
import type { DerivativeTicker, DerivativesExchange, DerivativesTrackingOptions } from "@/lib/coingecko/derivatives-types";

export const metadata: Metadata = { title: "Derivatives Overview" };

export default async function Page() {
  let options: DerivativesTrackingOptions;
  let exchanges: DerivativesExchange[];
  let contracts: DerivativeTicker[];
  try {
    options = await getDerivativesTrackingOptions();
    exchanges = options.rankedExchanges;
    contracts = await getDerivatives({ coinIds: options.coins.map((coin) => coin.id), rwaIds: options.rwas.map((rwa) => rwa.id), exchangeIds: options.trackedExchangeIds, page: 1, perPage: 100, order: "open_interest_desc" });
  } catch (error) {
    const message = error instanceof CoinGeckoApiError ? error.message : "CoinGecko could not provide derivatives data.";
    return <DerivativesErrorView message={message} retryHref="/markets/derivatives" />;
  }
  const fetchedAt = new Date().toISOString();
  return <DerivativesOverview exchanges={exchanges} contracts={contracts} options={options} fetchedAt={fetchedAt} />;
}
