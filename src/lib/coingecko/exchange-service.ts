import "server-only";
import { coingeckoRequest, CoinGeckoApiError } from "./client";
import type {
  ExchangeDetails,
  ExchangeIdName,
  ExchangeListItem,
  ExchangeQueryParams,
  ExchangeTickerOrder,
  ExchangeTickerQueryParams,
  ExchangeTickersResponse,
  ExchangeVolumeChartPoint,
  ExchangeVolumeDays,
} from "./exchange-types";

const TICKER_ORDERS = new Set<ExchangeTickerOrder>([
  "market_cap_asc", "market_cap_desc", "last_traded_at_desc", "last_traded_at_asc",
  "volume_desc", "volume_asc", "base_target",
]);
const VOLUME_DAYS = new Set<ExchangeVolumeDays>([1, 7, 14, 30, 90, 180, 365]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function validateId(id: string) {
  if (!/^[a-z0-9][a-z0-9_-]{0,100}$/i.test(id)) throw new CoinGeckoApiError(400, "Invalid exchange ID.");
  return encodeURIComponent(id);
}

export async function getExchanges(input: ExchangeQueryParams = {}): Promise<ExchangeListItem[]> {
  const page = input.page ?? 1;
  const perPage = input.perPage ?? 50;
  if (!Number.isInteger(page) || page < 1 || page > 10_000) throw new CoinGeckoApiError(400, "Page must be a positive integer.");
  if (!Number.isInteger(perPage) || perPage < 1 || perPage > 250) throw new CoinGeckoApiError(400, "Page size must be between 1 and 250.");
  const params = new URLSearchParams({ page: String(page), per_page: String(perPage) });
  const data = await coingeckoRequest<unknown>("/exchanges", params, 60);
  if (!Array.isArray(data) || data.some((item) => !isRecord(item) || typeof item.id !== "string" || typeof item.name !== "string")) {
    throw new CoinGeckoApiError(502, "CoinGecko returned an unexpected exchange list.");
  }
  return data as ExchangeListItem[];
}

export async function getExchangeList(): Promise<ExchangeIdName[]> {
  const data = await coingeckoRequest<unknown>("/exchanges/list", undefined, 3600);
  if (!Array.isArray(data) || data.some((item) => !isRecord(item) || typeof item.id !== "string" || typeof item.name !== "string")) {
    throw new CoinGeckoApiError(502, "CoinGecko returned an unexpected exchange ID list.");
  }
  return data as ExchangeIdName[];
}

export async function getExchangeDetails(id: string): Promise<ExchangeDetails> {
  const data = await coingeckoRequest<unknown>(`/exchanges/${validateId(id)}`, undefined, 90);
  if (!isRecord(data) || typeof data.name !== "string") throw new CoinGeckoApiError(502, "CoinGecko returned unexpected exchange details.");
  return data as unknown as ExchangeDetails;
}

export async function getExchangeTickers(id: string, input: ExchangeTickerQueryParams = {}): Promise<ExchangeTickersResponse> {
  const page = input.page ?? 1;
  const order = input.order ?? "volume_desc";
  if (!Number.isInteger(page) || page < 1 || page > 10_000) throw new CoinGeckoApiError(400, "Page must be a positive integer.");
  if (!TICKER_ORDERS.has(order)) throw new CoinGeckoApiError(400, "Invalid exchange ticker sort order.");
  if (input.coinIds && (input.coinIds.length > 100 || input.coinIds.some((value) => !/^[a-z0-9][a-z0-9_-]{0,100}$/i.test(value)))) {
    throw new CoinGeckoApiError(400, "Invalid coin IDs.");
  }
  const params = new URLSearchParams({ page: String(page), order, include_exchange_logo: String(input.includeExchangeLogo ?? true) });
  if (input.coinIds?.length) params.set("coin_ids", [...new Set(input.coinIds)].join(","));
  if (input.depth) params.set("depth", "true");
  const data = await coingeckoRequest<unknown>(`/exchanges/${validateId(id)}/tickers`, params, 60);
  if (!isRecord(data) || typeof data.name !== "string" || !Array.isArray(data.tickers) || data.tickers.some((ticker) => !isRecord(ticker) || typeof ticker.base !== "string" || typeof ticker.target !== "string")) {
    throw new CoinGeckoApiError(502, "CoinGecko returned an unexpected ticker response.");
  }
  return { ...(data as unknown as ExchangeTickersResponse), page };
}

export async function getExchangeVolumeChart(id: string, days: ExchangeVolumeDays = 7): Promise<ExchangeVolumeChartPoint[]> {
  if (!VOLUME_DAYS.has(days)) throw new CoinGeckoApiError(400, "Unsupported exchange volume chart timeframe.");
  const params = new URLSearchParams({ days: String(days) });
  const data = await coingeckoRequest<unknown>(`/exchanges/${validateId(id)}/volume_chart`, params, 300);
  if (!Array.isArray(data) || data.some((entry) => !Array.isArray(entry) || entry.length < 2)) {
    throw new CoinGeckoApiError(502, "CoinGecko returned an unexpected exchange volume chart.");
  }
  const points: ExchangeVolumeChartPoint[] = [];
  for (const [rawTime, rawVolume] of data as unknown[][]) {
    const timestamp = typeof rawTime === "number" ? rawTime : Number(rawTime);
    const volume = typeof rawVolume === "number" ? rawVolume : Number(rawVolume);
    if (Number.isFinite(timestamp) && timestamp > 0 && Number.isFinite(volume) && volume >= 0) points.push({ timestamp, volume });
  }
  return points;
}
