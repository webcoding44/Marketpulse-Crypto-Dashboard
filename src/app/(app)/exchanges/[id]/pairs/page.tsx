import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExchangeErrorView, ExchangePairsExplorer } from "@/features/exchanges/exchange-explorer";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import { getExchangeDetails, getExchangeTickers } from "@/lib/coingecko/exchange-service";
import type { ExchangeDetails, ExchangeTickerOrder, ExchangeTickersResponse } from "@/lib/coingecko/exchange-types";

export const metadata: Metadata = { title: "Exchange Trading Pairs" };

type Query = Record<string, string | string[] | undefined>;
const orders = new Set<ExchangeTickerOrder>(["market_cap_asc", "market_cap_desc", "last_traded_at_desc", "last_traded_at_asc", "volume_desc", "volume_asc", "base_target"]);
function single(value: string | string[] | undefined) { return Array.isArray(value) ? value[0] : value; }

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Query> }) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const pageValue = Number(single(query.page) ?? "1");
  const page = Number.isInteger(pageValue) && pageValue > 0 ? Math.min(pageValue, 10_000) : 1;
  const rawOrder = single(query.order) as ExchangeTickerOrder | undefined;
  const order = rawOrder && orders.has(rawOrder) ? rawOrder : "volume_desc";
  const coinIds = (single(query.coin_ids) ?? "").split(",").map((value) => value.trim()).filter(Boolean).slice(0, 100).join(",");
  const depth = single(query.depth) === "true";
  let exchange: ExchangeDetails;
  let initial: ExchangeTickersResponse;
  try {
    [exchange, initial] = await Promise.all([
      getExchangeDetails(id),
      getExchangeTickers(id, { page, order, coinIds: coinIds ? coinIds.split(",") : undefined, depth }),
    ]);
  } catch (error) {
    if (error instanceof CoinGeckoApiError && error.status === 404) notFound();
    const message = error instanceof CoinGeckoApiError ? error.message : "Exchange trading pairs are temporarily unavailable.";
    return <ExchangeErrorView message={message} retryHref={"/exchanges/" + encodeURIComponent(id) + "/pairs"} />;
  }
  return <ExchangePairsExplorer exchangeId={id} exchangeName={exchange.name} initial={initial} page={page} order={order} coinIds={coinIds} depth={depth} />;
}
