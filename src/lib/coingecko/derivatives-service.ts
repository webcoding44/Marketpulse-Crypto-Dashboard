import "server-only";
import { coingeckoRequest, CoinGeckoApiError } from "./client";
import { getRwaList } from "./rwa-service";
import type {
  DerivativeContractType,
  DerivativeOrder,
  DerivativeTicker,
  DerivativesExchange,
  DerivativesExchangeDetails,
  DerivativesExchangeIdName,
  DerivativesExchangeOrder,
  DerivativesIncludeTickers,
  DerivativesQuery,
  DerivativesExchangesQuery,
  DerivativesTrackingOptions,
} from "./derivatives-types";

const CONTRACT_TYPES = new Set<DerivativeContractType>(["perpetual", "futures"]);
const TICKER_ORDERS = new Set<DerivativeOrder>(["open_interest_desc", "open_interest_asc", "volume_desc", "volume_asc"]);
const EXCHANGE_ORDERS = new Set<DerivativesExchangeOrder>([
  "open_interest_btc_desc", "open_interest_btc_asc", "trade_volume_24h_btc_desc", "trade_volume_24h_btc_asc", "name_asc", "name_desc",
]);

function record(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
export function isValidDerivativesExchangeId(value: string) { return /^[a-z0-9][a-z0-9_-]{0,100}$/i.test(value); }
function validId(value: string) { return isValidDerivativesExchangeId(value); }
function validatePage(page: number, perPage: number) {
  if (!Number.isInteger(page) || page < 1 || page > 10_000) throw new CoinGeckoApiError(400, "Page must be a positive integer.");
  if (!Number.isInteger(perPage) || perPage < 1 || perPage > 250) throw new CoinGeckoApiError(400, "Page size must be between 1 and 250.");
}
function validateIdList(values: string[], label: string) {
  if (values.length > 250 || values.some((value) => !validId(value))) throw new CoinGeckoApiError(400, `Invalid ${label}.`);
}

export async function getDerivatives(input: DerivativesQuery): Promise<DerivativeTicker[]> {
  const page = input.page ?? 1;
  const perPage = input.perPage ?? 50;
  const order = input.order ?? "open_interest_desc";
  validatePage(page, perPage);
  if (input.contractType && !CONTRACT_TYPES.has(input.contractType)) throw new CoinGeckoApiError(400, "Invalid contract type.");
  if (!TICKER_ORDERS.has(order)) throw new CoinGeckoApiError(400, "Invalid derivatives order.");
  validateIdList(input.coinIds, "coin IDs");
  validateIdList(input.rwaIds, "RWA IDs");
  validateIdList(input.exchangeIds, "derivatives exchange IDs");
  if (!input.coinIds.length && !input.rwaIds.length) throw new CoinGeckoApiError(400, "Specify at least one tracked coin or RWA filter.");
  if (!input.exchangeIds.length) throw new CoinGeckoApiError(400, "Specify at least one derivatives exchange filter.");
  if (input.coinIds.length + input.rwaIds.length + input.exchangeIds.length > 250) throw new CoinGeckoApiError(400, "At most 250 tracked IDs may be sent in one request.");

  const params = new URLSearchParams({
    coin_ids: [...new Set(input.coinIds)].join(","),
    rwa_ids: [...new Set(input.rwaIds)].join(","),
    exchange_ids: [...new Set(input.exchangeIds)].join(","),
    page: String(page), per_page: String(perPage), order,
  });
  if (input.contractType) params.set("contract_type", input.contractType);
  const data = await coingeckoRequest<unknown>("/derivatives", params, 45);
  if (!Array.isArray(data) || data.some((item) => !record(item) || typeof item.market !== "string" || typeof item.symbol !== "string" || typeof item.exchange_id !== "string" || typeof item.index_id !== "string")) {
    throw new CoinGeckoApiError(502, "CoinGecko returned an unexpected derivatives response.");
  }
  return data as DerivativeTicker[];
}

export async function getDerivativesExchanges(input: DerivativesExchangesQuery = {}): Promise<DerivativesExchange[]> {
  const page = input.page ?? 1;
  const perPage = input.perPage ?? 50;
  const order = input.order ?? "open_interest_btc_desc";
  validatePage(page, perPage);
  if (!EXCHANGE_ORDERS.has(order)) throw new CoinGeckoApiError(400, "Invalid derivatives exchange order.");
  const params = new URLSearchParams({ page: String(page), per_page: String(perPage), order });
  const data = await coingeckoRequest<unknown>("/derivatives/exchanges", params, 60);
  if (!Array.isArray(data) || data.some((item) => !record(item) || typeof item.id !== "string" || typeof item.name !== "string")) {
    throw new CoinGeckoApiError(502, "CoinGecko returned an unexpected derivatives exchange list.");
  }
  return data as DerivativesExchange[];
}

export async function getDerivativesExchangeList(): Promise<DerivativesExchangeIdName[]> {
  const data = await coingeckoRequest<unknown>("/derivatives/exchanges/list", undefined, 3600);
  if (!Array.isArray(data) || data.some((item) => !record(item) || typeof item.id !== "string" || typeof item.name !== "string")) {
    throw new CoinGeckoApiError(502, "CoinGecko returned an unexpected derivatives exchange ID list.");
  }
  return data as DerivativesExchangeIdName[];
}

function requiredNumberOrString(value: unknown, field: string): number | string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value))) return value;
  throw new CoinGeckoApiError(502, `CoinGecko returned an invalid ${field} value.`);
}
function optionalNumber(value: unknown, field: string): number | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  throw new CoinGeckoApiError(502, `CoinGecko returned an invalid ${field} value.`);
}
function optionalText(value: unknown, field: string): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || typeof value === "string") return value;
  throw new CoinGeckoApiError(502, `CoinGecko returned an invalid ${field} value.`);
}
function parseConverted(value: unknown, field: string) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (!record(value)) throw new CoinGeckoApiError(502, `CoinGecko returned invalid ${field} conversions.`);
  return {
    btc: value.btc === undefined ? undefined : requiredNumberOrString(value.btc, `${field}.btc`),
    eth: value.eth === undefined ? undefined : requiredNumberOrString(value.eth, `${field}.eth`),
    usd: value.usd === undefined ? undefined : requiredNumberOrString(value.usd, `${field}.usd`),
  };
}
function parseDetailTicker(value: unknown) {
  if (!record(value) || typeof value.symbol !== "string") throw new CoinGeckoApiError(502, "CoinGecko returned an invalid derivatives ticker.");
  return {
    symbol: value.symbol,
    base: optionalText(value.base, "ticker base"),
    target: optionalText(value.target, "ticker target"),
    coin_id: optionalText(value.coin_id, "ticker coin ID"),
    target_coin_id: optionalText(value.target_coin_id, "ticker target coin ID"),
    rwa_id: optionalText(value.rwa_id, "ticker RWA ID"),
    trade_url: optionalText(value.trade_url, "ticker trade URL"),
    contract_type: optionalText(value.contract_type, "ticker contract type"),
    last: value.last === undefined ? undefined : requiredNumberOrString(value.last, "ticker last price"),
    h24_percentage_change: optionalNumber(value.h24_percentage_change, "ticker 24h change"),
    index: optionalNumber(value.index, "ticker index"),
    index_basis_percentage: optionalNumber(value.index_basis_percentage, "ticker index basis"),
    bid_ask_spread: optionalNumber(value.bid_ask_spread, "ticker spread"),
    funding_rate: optionalNumber(value.funding_rate, "ticker funding rate"),
    open_interest_usd: value.open_interest_usd === undefined ? undefined : requiredNumberOrString(value.open_interest_usd, "ticker open interest"),
    h24_volume: value.h24_volume === undefined ? undefined : requiredNumberOrString(value.h24_volume, "ticker 24h volume"),
    converted_volume: parseConverted(value.converted_volume, "ticker volume"),
    converted_last: parseConverted(value.converted_last, "ticker last price"),
    last_traded: optionalNumber(value.last_traded, "ticker last traded time"),
    expired_at: optionalNumber(value.expired_at, "ticker expiry"),
  };
}
function parseExchangeDetails(data: Record<string, unknown>): DerivativesExchangeDetails {
  if (typeof data.name !== "string" || !Array.isArray(data.tickers)) throw new CoinGeckoApiError(502, "CoinGecko returned unexpected derivatives exchange details.");
  const pairCount = (value: unknown, label: string) => {
    const result = optionalNumber(value, label);
    return result === undefined ? null : result;
  };
  return {
    name: data.name,
    open_interest_btc: requiredNumberOrString(data.open_interest_btc, "exchange open interest"),
    trade_volume_24h_btc: requiredNumberOrString(data.trade_volume_24h_btc, "exchange 24h volume"),
    number_of_perpetual_pairs: pairCount(data.number_of_perpetual_pairs, "perpetual pair count"),
    number_of_futures_pairs: pairCount(data.number_of_futures_pairs, "futures pair count"),
    image: optionalText(data.image, "exchange image"),
    year_established: optionalNumber(data.year_established, "exchange establishment year"),
    country: optionalText(data.country, "exchange country"),
    description: optionalText(data.description, "exchange description"),
    url: optionalText(data.url, "exchange website"),
    tickers: data.tickers.map(parseDetailTicker),
  };
}

export async function getDerivativesExchangeDetails(id: string, includeTickers: DerivativesIncludeTickers = "unexpired"): Promise<DerivativesExchangeDetails> {
  if (!validId(id)) throw new CoinGeckoApiError(400, "Invalid derivatives exchange ID.");
  if (includeTickers !== "unexpired" && includeTickers !== "all") throw new CoinGeckoApiError(400, "Invalid ticker inclusion option.");
  const params = new URLSearchParams({ include_tickers: includeTickers });
  const data = await coingeckoRequest<unknown>(`/derivatives/exchanges/${encodeURIComponent(id)}`, params, 45);
  if (!record(data)) throw new CoinGeckoApiError(502, "CoinGecko returned unexpected derivatives exchange details.");
  return parseExchangeDetails(data);
}

/** Build one bounded tracked universe for the derivatives explorer; every input is cached server-side. */
export async function getDerivativesTrackingOptions(preloadedCoins?: DerivativesTrackingOptions["coins"]): Promise<DerivativesTrackingOptions> {
  const coinParams = new URLSearchParams({ vs_currency: "usd", order: "market_cap_desc", per_page: "100", page: "1", sparkline: "false" });
  const [coinData, rwaData, exchanges, rankedExchanges] = await Promise.all([
    preloadedCoins ? Promise.resolve(preloadedCoins.slice(0, 100)) : coingeckoRequest<unknown>("/coins/markets", coinParams, 3600),
    getRwaList(),
    getDerivativesExchangeList(),
    getDerivativesExchanges({ page: 1, perPage: 50, order: "open_interest_btc_desc" }),
  ]);
  if (!Array.isArray(coinData) || coinData.some((item) => !record(item) || typeof item.id !== "string" || typeof item.name !== "string" || typeof item.symbol !== "string")) {
    throw new CoinGeckoApiError(502, "CoinGecko returned an unexpected tracked coin list.");
  }
  const validRwas = rwaData.filter((item) => validId(item.id)).slice(0, 50);
  const supportedIds = new Set(exchanges.map((exchange) => exchange.id));
  const trackedExchangeIds = rankedExchanges.map((exchange) => exchange.id).filter((id) => supportedIds.has(id)).slice(0, 50);
  if (!trackedExchangeIds.length) throw new CoinGeckoApiError(502, "CoinGecko did not return derivatives exchange IDs.");
  return {
    coins: (coinData as { id: string; name: string; symbol: string }[]).slice(0, 100).map(({ id, name, symbol }) => ({ id, name, symbol })),
    rwas: validRwas.map(({ id, name, symbol }) => ({ id, name, symbol })),
    exchanges,
    rankedExchanges,
    trackedExchangeIds,
  };
}
