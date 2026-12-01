import "server-only";

import { coingeckoRequest } from "@/lib/coingecko/client";
import type {
  GlobalDefiData,
  OnchainDex,
  OnchainNetwork,
  OnchainPool,
  OnchainTokenMarket,
  OnchainTrade,
  OhlcvPoint,
  PoolSort,
  RecentlyUpdatedToken,
} from "@/lib/coingecko/onchain-types";

type JsonRecord = Record<string, unknown>;
const isRecord = (value: unknown): value is JsonRecord => typeof value === "object" && value !== null && !Array.isArray(value);
const records = (value: unknown): JsonRecord[] => Array.isArray(value) ? value.filter(isRecord) : [];
const str = (value: unknown): string | null => typeof value === "string" ? value : null;
const num = (value: unknown): number | null => {
  const parsed = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;
  return Number.isFinite(parsed) ? parsed : null;
};
const field = (source: JsonRecord, key: string): unknown => source[key];
const attrs = (resource: JsonRecord): JsonRecord => isRecord(resource.attributes) ? resource.attributes : {};
const resourceId = (resource: JsonRecord): string => typeof resource.id === "string" ? resource.id : "";
const rootData = (value: unknown): JsonRecord => isRecord(value) && isRecord(value.data) ? value.data : {};
const includedResources = (value: unknown): JsonRecord[] => isRecord(value) ? records(value.included) : [];

function relation(resource: JsonRecord, key: string): { id: string; type: string } | null {
  const relationships = isRecord(resource.relationships) ? resource.relationships : {};
  const target = relationships[key];
  const data = isRecord(target) && isRecord(target.data) ? target.data : null;
  return data && typeof data.id === "string" ? { id: data.id, type: typeof data.type === "string" ? data.type : "" } : null;
}

function included(resource: JsonRecord, key: string, includes: JsonRecord[]): JsonRecord | null {
  const target = relation(resource, key);
  return target ? includes.find((item) => item.id === target.id && (!target.type || item.type === target.type)) ?? null : null;
}

function validateNetworkId(id: string): string {
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(id)) throw new Error("Invalid network ID.");
  return encodeURIComponent(id);
}

function validateAddress(address: string): string {
  if (!/^[a-zA-Z0-9]{20,128}$/.test(address)) throw new Error("Invalid onchain address.");
  return encodeURIComponent(address);
}

export function parseNetwork(resource: JsonRecord): OnchainNetwork | null {
  const id = resourceId(resource);
  const a = attrs(resource);
  const name = str(a.name);
  if (!id || !name) return null;
  return { id, name, platformId: str(a.coingecko_asset_platform_id), imageUrl: str(a.image_url) ?? str(a.image) };
}

export async function getOnchainNetworks(): Promise<OnchainNetwork[]> {
  const response = await coingeckoRequest<unknown>("/onchain/networks", undefined, 3600);
  return records(rootData(response)).map(parseNetwork).filter((value): value is OnchainNetwork => value !== null);
}

export async function getGlobalDefiData(): Promise<GlobalDefiData> {
  const response = await coingeckoRequest<unknown>("/global/decentralized_finance_defi", undefined, 60);
  const data = rootData(response);
  const a = isRecord(data.attributes) ? data.attributes : data;
  return {
    defiMarketCap: num(field(a, "defi_market_cap")),
    ethMarketCap: num(field(a, "eth_market_cap")),
    defiToEthRatio: num(field(a, "defi_to_eth_ratio")),
    tradingVolume24h: num(field(a, "trading_volume_24h")),
    defiDominance: num(field(a, "defi_dominance")),
    topCoinName: str(field(a, "top_coin_name")),
    topCoinDefiDominance: num(field(a, "top_coin_defi_dominance")),
  };
}

export async function getDexesByNetwork(networkId: string): Promise<OnchainDex[]> {
  const response = await coingeckoRequest<unknown>(`/onchain/networks/${validateNetworkId(networkId)}/dexes`, undefined, 3600);
  return records(rootData(response)).flatMap((resource) => {
    const id = resourceId(resource);
    const a = attrs(resource);
    const name = str(a.name);
    return id && name ? [{ id, name, imageUrl: str(a.image_url) }] : [];
  });
}

function nestedNumber(source: JsonRecord, key: string, period: string): number | null {
  const parent = source[key];
  if (!isRecord(parent)) return null;
  return num(parent[period]);
}

function parsePool(resource: JsonRecord, includes: JsonRecord[], networkId: string): OnchainPool | null {
  const id = resourceId(resource);
  const a = attrs(resource);
  const base = included(resource, "base_token", includes);
  const quote = included(resource, "quote_token", includes);
  const dex = included(resource, "dex", includes);
  const network = included(resource, "network", includes);
  const ba = base ? attrs(base) : {};
  const qa = quote ? attrs(quote) : {};
  const da = dex ? attrs(dex) : {};
  const na = network ? attrs(network) : {};
  const address = str(a.address) ?? id.split("_").at(-1) ?? id;
  const txns = isRecord(a.transactions) && isRecord(a.transactions.h24) ? a.transactions.h24 : {};
  const buys = num(txns.buys);
  const sells = num(txns.sells);
  const networkRelation = relation(resource, "network");
  const dexRelation = relation(resource, "dex");
  if (!id || !address) return null;
  return {
    id,
    address,
    name: str(a.name) ?? `${str(ba.symbol) ?? "?"}/${str(qa.symbol) ?? "?"}`,
    networkId: networkRelation?.id ?? networkId,
    networkName: str(na.name),
    dexId: dexRelation?.id ?? null,
    dexName: str(da.name),
    baseTokenAddress: str(ba.address),
    baseTokenName: str(ba.name),
    baseTokenSymbol: str(ba.symbol),
    baseTokenImage: str(ba.image_url),
    quoteTokenAddress: str(qa.address),
    quoteTokenName: str(qa.name),
    quoteTokenSymbol: str(qa.symbol),
    quoteTokenImage: str(qa.image_url),
    basePriceUsd: num(a.base_token_price_usd),
    quotePriceUsd: num(a.quote_token_price_usd),
    priceChange1h: nestedNumber(a, "price_change_percentage", "h1"),
    priceChange24h: nestedNumber(a, "price_change_percentage", "h24"),
    volume24h: nestedNumber(a, "volume_usd", "h24"),
    reserveUsd: num(a.reserve_in_usd),
    fdvUsd: num(a.fdv_usd),
    marketCapUsd: num(a.market_cap_usd),
    transactions24h: buys !== null || sells !== null ? (buys ?? 0) + (sells ?? 0) : null,
    createdAt: str(a.pool_created_at),
  };
}

function parsePoolsResponse(response: unknown, networkId: string): OnchainPool[] {
  const includes = includedResources(response);
  return records(rootData(response)).map((resource) => parsePool(resource, includes, networkId)).filter((pool): pool is OnchainPool => pool !== null);
}

export async function getTopPools(networkId: string, options: { page?: number; sort?: PoolSort; dex?: string } = {}): Promise<OnchainPool[]> {
  const network = validateNetworkId(networkId);
  const page = Math.max(1, Math.min(10, Math.floor(options.page ?? 1)));
  const query = new URLSearchParams({ include: "base_token,quote_token,dex,network", page: String(page), sort: options.sort ?? "h24_volume_usd_desc" });
  const endpoint = options.dex
    ? `/onchain/networks/${network}/dexes/${validateNetworkId(options.dex)}/pools`
    : `/onchain/networks/${network}/pools`;
  const response = await coingeckoRequest<unknown>(endpoint, query, 60);
  return parsePoolsResponse(response, networkId);
}

export async function getTrendingPools(options: { page?: number; duration?: "5m" | "1h" | "6h" | "24h"; networkId?: string } = {}): Promise<OnchainPool[]> {
  const page = Math.max(1, Math.min(10, Math.floor(options.page ?? 1)));
  const query = new URLSearchParams({ include: "base_token,quote_token,dex,network", page: String(page), duration: options.duration ?? "24h" });
  const path = options.networkId
    ? `/onchain/networks/${validateNetworkId(options.networkId)}/trending_pools`
    : "/onchain/networks/trending_pools";
  const response = await coingeckoRequest<unknown>(path, query, 60);
  return parsePoolsResponse(response, options.networkId ?? "");
}

export async function getNewPools(networkId?: string, page = 1): Promise<OnchainPool[]> {
  const safePage = Math.max(1, Math.min(10, Math.floor(page)));
  const query = new URLSearchParams({ include: "base_token,quote_token,dex,network", page: String(safePage) });
  const path = networkId ? `/onchain/networks/${validateNetworkId(networkId)}/new_pools` : "/onchain/networks/new_pools";
  const response = await coingeckoRequest<unknown>(path, query, 60);
  return parsePoolsResponse(response, networkId ?? "");
}

export async function searchOnchainPools(queryText: string, networkId?: string, page = 1): Promise<OnchainPool[]> {
  const query = new URLSearchParams({ query: queryText.trim().slice(0, 100), include: "base_token,quote_token,dex,network", page: String(Math.max(1, Math.min(10, Math.floor(page)))) });
  if (networkId) query.set("network", validateNetworkId(networkId));
  const response = await coingeckoRequest<unknown>("/onchain/search/pools", query, 60);
  return parsePoolsResponse(response, networkId ?? "");
}

export async function getPoolDetails(networkId: string, address: string): Promise<OnchainPool | null> {
  const path = `/onchain/networks/${validateNetworkId(networkId)}/pools/${validateAddress(address)}`;
  const query = new URLSearchParams({ include: "base_token,quote_token,dex,network" });
  const response = await coingeckoRequest<unknown>(path, query, 60);
  const pool = parsePool(rootData(response), includedResources(response), networkId);
  return pool;
}

export async function getPoolOhlcv(networkId: string, address: string, timeframe: "day" | "hour" | "minute", aggregate = 1): Promise<OhlcvPoint[]> {
  const validAgg: Record<typeof timeframe, number[]> = { day: [1], hour: [1, 4, 12], minute: [1, 5, 15] };
  if (!validAgg[timeframe].includes(aggregate)) throw new Error("Unsupported OHLCV aggregation.");
  const intervalMinutes = timeframe === "day" ? 1440 : timeframe === "hour" ? aggregate * 60 : aggregate;
  const limit = Math.min(1000, Math.floor((180 * 24 * 60) / intervalMinutes));
  const query = new URLSearchParams({ aggregate: String(aggregate), limit: String(limit), currency: "usd" });
  const path = `/onchain/networks/${validateNetworkId(networkId)}/pools/${validateAddress(address)}/ohlcv/${timeframe}`;
  const response = await coingeckoRequest<unknown>(path, query, 300);
  const data = rootData(response);
  const attributes = isRecord(data.attributes) ? data.attributes : {};
  const ohlcv = attributes.ohlcv_list;
  const raw = Array.isArray(ohlcv) ? ohlcv : isRecord(ohlcv) && Array.isArray(ohlcv.data) ? ohlcv.data : [];
  return raw.flatMap((entry) => Array.isArray(entry) && entry.length >= 6 ? [{ time: num(entry[0]) ?? 0, open: num(entry[1]) ?? 0, high: num(entry[2]) ?? 0, low: num(entry[3]) ?? 0, close: num(entry[4]) ?? 0, volume: num(entry[5]) ?? 0 }] : []).filter((candle) => candle.time > 0 && candle.open > 0 && candle.high > 0 && candle.low > 0 && candle.close > 0).sort((a, b) => a.time - b.time);
}

export async function getPoolTrades(networkId: string, address: string): Promise<OnchainTrade[]> {
  const path = `/onchain/networks/${validateNetworkId(networkId)}/pools/${validateAddress(address)}/trades`;
  const response = await coingeckoRequest<unknown>(path, undefined, 45);
  return records(rootData(response)).map((resource) => {
    const a = attrs(resource);
    return { id: resourceId(resource), txHash: str(a.tx_hash), kind: str(a.kind), volumeUsd: num(a.volume_in_usd), timestamp: str(a.block_timestamp), anomalous: a.is_anomalous === true };
  });
}

function parseRecentToken(resource: JsonRecord, includes: JsonRecord[]): RecentlyUpdatedToken | null {
  const id = resourceId(resource);
  const a = attrs(resource);
  const network = included(resource, "network", includes);
  const networkRel = relation(resource, "network");
  const address = str(a.address) ?? id;
  if (!id || !address || !networkRel?.id) return null;
  return { id, address, networkId: networkRel.id, networkName: network ? str(attrs(network).name) : null, name: str(a.name), symbol: str(a.symbol), imageUrl: str(a.image_url), decimals: num(a.decimals), coinId: str(a.coingecko_coin_id), score: num(a.gt_score), updatedAt: str(a.updated_at) ?? str(a.last_updated) };
}

export async function getRecentlyUpdatedTokens(networkId?: string, page = 1): Promise<RecentlyUpdatedToken[]> {
  const query = new URLSearchParams({ include: "network", page: String(Math.max(1, Math.min(10, Math.floor(page)))) });
  if (networkId) query.set("network", validateNetworkId(networkId));
  const response = await coingeckoRequest<unknown>("/onchain/tokens/info_recently_updated", query, 300);
  const includes = includedResources(response);
  return records(rootData(response)).map((resource) => parseRecentToken(resource, includes)).filter((token): token is RecentlyUpdatedToken => token !== null);
}

function parseTokenMarket(resource: JsonRecord): OnchainTokenMarket | null {
  const id = resourceId(resource);
  const a = attrs(resource);
  const address = str(a.address) ?? id;
  if (!id || !address) return null;
  return { id, address, name: str(a.name), symbol: str(a.symbol), imageUrl: str(a.image_url), priceUsd: num(a.price_usd), marketCapUsd: num(a.market_cap_usd), fdvUsd: num(a.fdv_usd), totalSupply: num(a.total_supply), normalizedTotalSupply: num(a.normalized_total_supply), volume24hUsd: num(a.volume_usd), reserveUsd: num(a.total_reserve_in_usd), lastTradeAt: str(a.last_trade_timestamp) };
}

export async function getMultipleOnchainTokens(networkId: string, addresses: string[]): Promise<OnchainTokenMarket[]> {
  const unique = [...new Set(addresses)].slice(0, 30);
  if (!unique.length) return [];
  const path = `/onchain/networks/${validateNetworkId(networkId)}/tokens/multi/${unique.map(validateAddress).join("%2C")}`;
  const response = await coingeckoRequest<unknown>(path, undefined, 60);
  return records(rootData(response)).map(parseTokenMarket).filter((token): token is OnchainTokenMarket => token !== null);
}

export async function getOnchainToken(networkId: string, address: string): Promise<OnchainTokenMarket | null> {
  const path = `/onchain/networks/${validateNetworkId(networkId)}/tokens/${validateAddress(address)}`;
  const response = await coingeckoRequest<unknown>(path, undefined, 60);
  return parseTokenMarket(rootData(response));
}

export async function getOnchainTokenInfo(networkId: string, address: string): Promise<JsonRecord | null> {
  const path = `/onchain/networks/${validateNetworkId(networkId)}/tokens/${validateAddress(address)}/info`;
  const response = await coingeckoRequest<unknown>(path, undefined, 300);
  const data = rootData(response);
  return Object.keys(data).length ? data : null;
}

export async function getTokenPools(networkId: string, address: string): Promise<OnchainPool[]> {
  const path = `/onchain/networks/${validateNetworkId(networkId)}/tokens/${validateAddress(address)}/pools`;
  const query = new URLSearchParams({ include: "base_token,quote_token,dex,network" });
  const response = await coingeckoRequest<unknown>(path, query, 60);
  return parsePoolsResponse(response, networkId);
}
