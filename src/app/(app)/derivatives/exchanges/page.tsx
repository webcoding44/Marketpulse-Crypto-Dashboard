import type { Metadata } from "next";
import { DerivativesErrorView, DerivativesExchangesExplorer } from "@/features/derivatives/derivatives-live";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import { getDerivativesExchangeList, getDerivativesExchanges } from "@/lib/coingecko/derivatives-service";
import type { DerivativesExchange, DerivativesExchangeIdName, DerivativesExchangeOrder } from "@/lib/coingecko/derivatives-types";

export const metadata: Metadata = { title: "Derivatives Exchanges" };
type Query = Record<string, string | string[] | undefined>;
function value(item: string | string[] | undefined) { return Array.isArray(item) ? item[0] : item; }
const orders = new Set<DerivativesExchangeOrder>(["open_interest_btc_asc", "open_interest_btc_desc", "trade_volume_24h_btc_asc", "trade_volume_24h_btc_desc", "name_asc", "name_desc"]);

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const pageValue = Number(value(query.page) ?? "1");
  const sizeValue = Number(value(query.per_page) ?? "50");
  const page = Number.isInteger(pageValue) && pageValue > 0 ? Math.min(pageValue, 10_000) : 1;
  const perPage = [25, 50, 100, 250].includes(sizeValue) ? sizeValue : 50;
  const rawOrder = value(query.order) as DerivativesExchangeOrder | undefined;
  const order = rawOrder && orders.has(rawOrder) ? rawOrder : "open_interest_btc_desc";
  let exchanges: DerivativesExchange[];
  let exchangeIds: DerivativesExchangeIdName[];
  try {
    [exchanges, exchangeIds] = await Promise.all([getDerivativesExchanges({ page, perPage, order }), getDerivativesExchangeList()]);
  } catch (error) {
    const message = error instanceof CoinGeckoApiError ? error.message : "CoinGecko could not provide derivatives exchange data.";
    return <DerivativesErrorView message={message} retryHref="/derivatives/exchanges" />;
  }
  const fetchedAt = new Date().toISOString();
  return <DerivativesExchangesExplorer rows={exchanges} exchangeIds={exchangeIds} page={page} perPage={perPage} order={order} query={value(query.q) ?? ""} country={value(query.country) ?? ""} fetchedAt={fetchedAt} />;
}
