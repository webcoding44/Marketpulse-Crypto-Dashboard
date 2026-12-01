import type { Metadata } from "next";
import { DerivativesErrorView, FuturesExplorer } from "@/features/derivatives/derivatives-live";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import { getDerivatives, getDerivativesTrackingOptions } from "@/lib/coingecko/derivatives-service";
import type { DerivativeContractType, DerivativeOrder, DerivativeTicker, DerivativesTrackingOptions } from "@/lib/coingecko/derivatives-types";

export const metadata: Metadata = { title: "Futures & Perpetuals" };
type Query = Record<string, string | string[] | undefined>;
function value(item: string | string[] | undefined) { return Array.isArray(item) ? item[0] : item; }
const orders = new Set<DerivativeOrder>(["open_interest_desc", "open_interest_asc", "volume_desc", "volume_asc"]);

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const pageValue = Number(value(query.page) ?? "1");
  const sizeValue = Number(value(query.per_page) ?? "50");
  const page = Number.isInteger(pageValue) && pageValue > 0 ? Math.min(pageValue, 10_000) : 1;
  const perPage = [25, 50, 100, 250].includes(sizeValue) ? sizeValue : 50;
  const typeValue = value(query.contract_type);
  const contractType: DerivativeContractType | undefined = typeValue === "perpetual" || typeValue === "futures" ? typeValue : undefined;
  const orderValue = value(query.order) as DerivativeOrder | undefined;
  const order = orderValue && orders.has(orderValue) ? orderValue : "open_interest_desc";
  const exchangeFilter = value(query.exchange_id) ?? "";
  const underlyingFilter = value(query.underlying) ?? "";
  let options: DerivativesTrackingOptions;
  let rows: DerivativeTicker[];
  let selectedExchange = "";
  let selectedUnderlying = "";
  try {
    options = await getDerivativesTrackingOptions();
    selectedExchange = options.exchanges.some((exchange) => exchange.id === exchangeFilter) ? exchangeFilter : "";
    const [assetType, assetId] = underlyingFilter.split(":", 2);
    const coin = assetType === "coin" ? options.coins.find((item) => item.id === assetId) : undefined;
    const rwa = assetType === "rwa" ? options.rwas.find((item) => item.id === assetId) : undefined;
    selectedUnderlying = coin ? `coin:${coin.id}` : rwa ? `rwa:${rwa.id}` : "";
    const coinIds = coin ? [coin.id] : rwa ? [] : options.coins.map((item) => item.id);
    const rwaIds = rwa ? [rwa.id] : coin ? [] : options.rwas.map((item) => item.id);
    rows = await getDerivatives({
      coinIds,
      rwaIds,
      exchangeIds: selectedExchange ? [selectedExchange] : options.trackedExchangeIds,
      contractType,
      page,
      perPage,
      order,
    });
  } catch (error) {
    const message = error instanceof CoinGeckoApiError ? error.message : "CoinGecko could not provide futures and perpetual data.";
    return <DerivativesErrorView message={message} retryHref="/derivatives/futures" />;
  }
  const fetchedAt = new Date().toISOString();
  return <FuturesExplorer rows={rows} options={options} page={page} perPage={perPage} contractType={contractType} exchangeId={selectedExchange} underlying={selectedUnderlying} order={order} query={value(query.q) ?? ""} fetchedAt={fetchedAt} />;
}
