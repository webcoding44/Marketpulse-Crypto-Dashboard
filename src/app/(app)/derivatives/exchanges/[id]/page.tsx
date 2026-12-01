import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DerivativesErrorView, DerivativesExchangeProfile } from "@/features/derivatives/derivatives-live";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import { getDerivativesExchangeDetails, getDerivativesExchangeList, isValidDerivativesExchangeId } from "@/lib/coingecko/derivatives-service";
import type { DerivativesExchangeDetails, DerivativesExchangeIdName, DerivativesIncludeTickers } from "@/lib/coingecko/derivatives-types";

export const metadata: Metadata = { title: "Derivatives Exchange" };

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (!isValidDerivativesExchangeId(id)) notFound();
  const requested = Array.isArray(query.include_tickers) ? query.include_tickers[0] : query.include_tickers;
  const includeTickers: DerivativesIncludeTickers = requested === "all" ? "all" : "unexpired";
  let exchangeIds: DerivativesExchangeIdName[];
  try {
    exchangeIds = await getDerivativesExchangeList();
  } catch (error) {
    const message = error instanceof CoinGeckoApiError ? error.message : "CoinGecko could not provide this derivatives exchange.";
    return <DerivativesErrorView message={message} retryHref="/derivatives/exchanges" />;
  }
  if (!exchangeIds.some((item) => item.id === id)) notFound();

  let exchange: DerivativesExchangeDetails;
  try {
    exchange = await getDerivativesExchangeDetails(id, includeTickers);
  } catch (error) {
    if (error instanceof CoinGeckoApiError && error.status === 404) notFound();
    const message = error instanceof CoinGeckoApiError ? error.message : "CoinGecko could not provide this derivatives exchange.";
    return <DerivativesErrorView message={message} retryHref="/derivatives/exchanges" />;
  }
  const fetchedAt = new Date().toISOString();
  return <DerivativesExchangeProfile exchange={exchange} exchangeId={id} exchangeNames={exchangeIds} includeTickers={includeTickers} fetchedAt={fetchedAt} />;
}
