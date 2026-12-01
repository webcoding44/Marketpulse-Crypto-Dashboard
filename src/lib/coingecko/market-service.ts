import "server-only";

import { coingeckoRequestWithMetadata, CoinGeckoApiError } from "@/lib/coingecko/client";
import type {
  CategoryOrder,
  CoinCategory,
  CoinMarketData,
  CoinMarketChangeKey,
  CoinMarketsParams,
  MarketChangePeriod,
  MarketMover,
  MarketMoversResult,
  MarketFetchResult,
  MoverDuration,
  TrendingCoin,
  TrendingCoinItem,
} from "@/lib/coingecko/market-types";
import type { TrendingNftItem } from "@/lib/coingecko/nft-types";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const asString = (value: unknown): string | null => typeof value === "string" ? value : null;
const asNumber = (value: unknown): number | null => typeof value === "number" && Number.isFinite(value) ? value : null;
const asStringArray = (value: unknown): string[] => Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
const arrayFrom = (value: unknown): unknown[] => Array.isArray(value) ? value : [];

function parseCoin(value: unknown): CoinMarketData | null {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.name !== "string" || typeof value.symbol !== "string") return null;
  const spark = isRecord(value.sparkline_in_7d) && Array.isArray(value.sparkline_in_7d.price)
    ? value.sparkline_in_7d.price.filter((item): item is number => typeof item === "number" && Number.isFinite(item))
    : null;
  return {
    id: value.id,
    name: value.name,
    symbol: value.symbol,
    image: asString(value.image),
    market_cap_rank: asNumber(value.market_cap_rank),
    current_price: asNumber(value.current_price),
    price_change_percentage_1h_in_currency: asNumber(value.price_change_percentage_1h_in_currency),
    price_change_percentage_24h_in_currency: asNumber(value.price_change_percentage_24h_in_currency),
    price_change_percentage_7d_in_currency: asNumber(value.price_change_percentage_7d_in_currency),
    price_change_percentage_14d_in_currency: asNumber(value.price_change_percentage_14d_in_currency),
    price_change_percentage_30d_in_currency: asNumber(value.price_change_percentage_30d_in_currency),
    market_cap: asNumber(value.market_cap),
    total_volume: asNumber(value.total_volume),
    high_24h: asNumber(value.high_24h),
    low_24h: asNumber(value.low_24h),
    circulating_supply: asNumber(value.circulating_supply),
    max_supply: asNumber(value.max_supply),
    sparkline_in_7d: spark ? { price: spark } : null,
    last_updated: asString(value.last_updated),
  };
}

function parseTrendingItem(value: unknown): TrendingCoinItem | null {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.name !== "string" || typeof value.symbol !== "string") return null;
  const rawData = isRecord(value.data) ? value.data : null;
  const rawChange = rawData && isRecord(rawData.price_change_percentage_24h) ? rawData.price_change_percentage_24h : null;
  const changes = rawChange ? Object.fromEntries(Object.entries(rawChange).map(([key, item]) => [key, asNumber(item)])) : null;
  return {
    id: value.id,
    name: value.name,
    symbol: value.symbol,
    market_cap_rank: asNumber(value.market_cap_rank),
    thumb: asString(value.thumb),
    small: asString(value.small),
    large: asString(value.large),
    score: asNumber(value.score),
    data: rawData ? {
      price: asNumber(rawData.price),
      price_change_percentage_24h: changes,
      market_cap: asString(rawData.market_cap),
      total_volume: asString(rawData.total_volume),
    } : null,
  };
}

function parseCategory(value: unknown): CoinCategory | null {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.name !== "string") return null;
  return {
    id: value.id,
    name: value.name,
    market_cap: asNumber(value.market_cap),
    market_cap_change_24h: asNumber(value.market_cap_change_24h),
    content: asString(value.content),
    top_3_coins_id: asStringArray(value.top_3_coins_id),
    top_3_coins: asStringArray(value.top_3_coins),
    volume_24h: asNumber(value.volume_24h),
    updated_at: asString(value.updated_at),
  };
}

const PERIODS: MarketChangePeriod[] = ["1h", "24h", "7d", "14d", "30d", "200d", "1y"];
const ORDERS = ["market_cap_desc", "market_cap_asc", "volume_desc", "volume_asc", "id_asc", "id_desc"] as const;

export async function getCoinMarketsWithMetadata(params: CoinMarketsParams = {}): Promise<MarketFetchResult<CoinMarketData[]>> {
  const page = Number.isInteger(params.page) && (params.page ?? 0) > 0 ? params.page! : 1;
  const perPage = Number.isInteger(params.perPage) && (params.perPage ?? 0) >= 1 && (params.perPage ?? 0) <= 250 ? params.perPage! : 50;
  const order = params.order && (ORDERS as readonly string[]).includes(params.order) ? params.order : "market_cap_desc";
  const periods = (params.priceChangePercentage ?? ["1h", "24h", "7d", "30d"]).filter((period) => PERIODS.includes(period));
  const query = new URLSearchParams({ vs_currency: "usd", order, per_page: String(perPage), page: String(page), sparkline: String(params.sparkline ?? true) });
  if (params.category) query.set("category", params.category);
  if (params.ids?.length) query.set("ids", [...new Set(params.ids)].join(","));
  if (periods.length) query.set("price_change_percentage", periods.join(","));
  const response = await coingeckoRequestWithMetadata<unknown>("/coins/markets", query, 60);
  return { data: arrayFrom(response.data).map(parseCoin).filter((coin): coin is CoinMarketData => coin !== null), fetchedAt: response.fetchedAt };
}

export async function getCoinMarkets(params: CoinMarketsParams = {}): Promise<CoinMarketData[]> {
  return (await getCoinMarketsWithMetadata(params)).data;
}

export async function getTrendingCoinsAndNfts(): Promise<{ coins: MarketFetchResult<TrendingCoin[]>; nfts: MarketFetchResult<TrendingNftItem[]> }> {
  const response = await coingeckoRequestWithMetadata<unknown>("/search/trending", undefined, 300);
  const root = isRecord(response.data) ? response.data : {};
  const entries = arrayFrom(root.coins).map((entry) => isRecord(entry) ? parseTrendingItem(entry.item) : null).filter((item): item is TrendingCoinItem => item !== null);
  const nfts: TrendingNftItem[] = arrayFrom(root.nfts).flatMap((value) => {
    if (!isRecord(value) || typeof value.id !== "string" || typeof value.name !== "string") return [];
    return [{
      id: value.id,
      name: value.name,
      symbol: asString(value.symbol),
      thumb: asString(value.thumb),
      nft_contract_id: asNumber(value.nft_contract_id),
      native_currency_symbol: asString(value.native_currency_symbol),
      floor_price_in_native_currency: asNumber(value.floor_price_in_native_currency),
      floor_price_24h_percentage_change: asNumber(value.floor_price_24h_percentage_change),
      data: isRecord(value.data) ? {
        floor_price: asString(value.data.floor_price),
        floor_price_in_usd_24h_percentage_change: typeof value.data.floor_price_in_usd_24h_percentage_change === "number" || typeof value.data.floor_price_in_usd_24h_percentage_change === "string" ? value.data.floor_price_in_usd_24h_percentage_change : null,
        h24_volume: asString(value.data.h24_volume),
        h24_average_sale_price: asString(value.data.h24_average_sale_price),
        sparkline: asString(value.data.sparkline),
        content: isRecord(value.data.content) ? { title: asString(value.data.content.title), description: asString(value.data.content.description) } : null,
      } : null,
    }];
  });
  let marketResponse: MarketFetchResult<CoinMarketData[]> | null = null;
  if (entries.length) {
    try {
      marketResponse = await getCoinMarketsWithMetadata({ ids: entries.map((item) => item.id), perPage: entries.length, sparkline: false, priceChangePercentage: ["24h"] });
    } catch {
      // The trending payload often includes prices itself; preserve the coin and NFT rankings if enrichment is unavailable.
    }
  }
  const byId = new Map((marketResponse?.data ?? []).map((coin) => [coin.id, coin]));
  const fetchedAt = [response.fetchedAt, marketResponse?.fetchedAt].filter((value): value is string => Boolean(value)).sort().at(-1) ?? response.fetchedAt;
  return {
    coins: { data: entries.map((item, index) => ({ item, market: byId.get(item.id) ?? null, position: item.score ?? index })), fetchedAt },
    nfts: { data: nfts, fetchedAt: response.fetchedAt },
  };
}

export async function getTrendingCoins(): Promise<MarketFetchResult<TrendingCoin[]>> {
  return (await getTrendingCoinsAndNfts()).coins;
}

const CATEGORY_ORDERS: CategoryOrder[] = ["market_cap_desc", "market_cap_asc", "name_asc", "name_desc", "market_cap_change_24h_desc", "market_cap_change_24h_asc"];
export async function getCoinCategoriesWithMetadata(order: CategoryOrder = "market_cap_desc"): Promise<MarketFetchResult<CoinCategory[]>> {
  const safeOrder = CATEGORY_ORDERS.includes(order) ? order : "market_cap_desc";
  const response = await coingeckoRequestWithMetadata<unknown>(`/coins/categories?order=${safeOrder}`, undefined, 300);
  return { data: arrayFrom(response.data).map(parseCategory).filter((category): category is CoinCategory => category !== null), fetchedAt: response.fetchedAt };
}

export async function getCoinCategories(order: CategoryOrder = "market_cap_desc"): Promise<CoinCategory[]> {
  return (await getCoinCategoriesWithMetadata(order)).data;
}

function parseMover(value: unknown, duration: MoverDuration): MarketMover | null {
  if (!isRecord(value) || typeof value.id !== "string" || typeof value.name !== "string" || typeof value.symbol !== "string") return null;
  const durationField = `usd_${duration}_change`;
  return {
    id: value.id,
    symbol: value.symbol,
    name: value.name,
    image: asString(value.image),
    market_cap_rank: asNumber(value.market_cap_rank),
    price: asNumber(value.usd),
    volume_24h: asNumber(value.usd_24h_vol),
    change: asNumber(value[durationField]) ?? (duration === "24h" ? asNumber(value.usd_24h_change) : null),
  };
}

function fallbackMover(coin: CoinMarketData, duration: MoverDuration): MarketMover {
  const changeField: Record<MoverDuration, CoinMarketChangeKey> = {
    "1h": "price_change_percentage_1h_in_currency",
    "24h": "price_change_percentage_24h_in_currency",
    "7d": "price_change_percentage_7d_in_currency",
    "14d": "price_change_percentage_14d_in_currency",
    "30d": "price_change_percentage_30d_in_currency",
  };
  return { id: coin.id, symbol: coin.symbol, name: coin.name, image: coin.image, market_cap_rank: coin.market_cap_rank, price: coin.current_price, volume_24h: coin.total_volume, change: coin[changeField[duration]] };
}

export async function getMarketMovers(duration: MoverDuration): Promise<MarketMoversResult> {
  const safeDuration = (["1h", "24h", "7d", "14d", "30d"] as MoverDuration[]).includes(duration) ? duration : "24h";
  const query = new URLSearchParams({ vs_currency: "usd", duration: safeDuration, price_change_percentage: safeDuration });
  try {
    const response = await coingeckoRequestWithMetadata<unknown>("/coins/top_gainers_losers", query, 60);
    const root = isRecord(response.data) ? response.data : {};
    return {
      fetchedAt: response.fetchedAt,
      duration: safeDuration,
      source: "official",
      fallbackMessage: null,
      datasetCount: null,
      minimumVolumeUsd: 50_000,
      top_gainers: arrayFrom(root.top_gainers).map((coin) => parseMover(coin, safeDuration)).filter((coin): coin is MarketMover => coin !== null),
      top_losers: arrayFrom(root.top_losers).map((coin) => parseMover(coin, safeDuration)).filter((coin): coin is MarketMover => coin !== null),
    };
  } catch (error) {
    if (!(error instanceof CoinGeckoApiError) || (error.status !== 401 && error.status !== 403)) throw error;
    const marketResponse = await getCoinMarketsWithMetadata({ perPage: 250, page: 1, sparkline: false, priceChangePercentage: [safeDuration] });
    const markets = marketResponse.data;
    const movers = markets.map((coin) => fallbackMover(coin, safeDuration)).filter((coin) => coin.volume_24h !== null && coin.volume_24h >= 50_000 && coin.change !== null);
    return {
      fetchedAt: marketResponse.fetchedAt,
      duration: safeDuration,
      source: "market-page-fallback",
      fallbackMessage: "CoinGecko’s dedicated gainers and losers endpoint is unavailable for this API credential. Rankings below use only the first 250 coins in the market list.",
      datasetCount: markets.length,
      minimumVolumeUsd: 50_000,
      top_gainers: movers.filter((coin) => (coin.change ?? 0) > 0).sort((a, b) => (b.change ?? 0) - (a.change ?? 0)).slice(0, 10),
      top_losers: movers.filter((coin) => (coin.change ?? 0) < 0).sort((a, b) => (a.change ?? 0) - (b.change ?? 0)).slice(0, 10),
    };
  }
}
