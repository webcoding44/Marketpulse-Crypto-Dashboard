import "server-only";
import { coingeckoRequest, CoinGeckoApiError } from "./client";
import type {
  RwaAssetType,
  RwaDetail,
  RwaListItem,
  RwaMarketItem,
  RwaMarketsParams,
  RwaMarketsResult,
  RwaSortOrder,
} from "./rwa-types";

const ASSET_TYPES = new Set<RwaAssetType>(["stock", "commodity", "etf"]);
const SORT_ORDERS = new Set<RwaSortOrder>([
  "market_cap_desc", "market_cap_asc", "volume_desc", "volume_asc", "id_asc", "id_desc",
]);
const PRICE_CHANGE_PERIODS = new Set(["1h", "24h", "7d", "14d", "30d", "200d", "1y"]);

export { CoinGeckoApiError as RwaApiError } from "./client";
const RwaApiError = CoinGeckoApiError;

function validAssetType(value?: string): RwaAssetType | undefined {
  if (value === undefined || value === "") return undefined;
  if (!ASSET_TYPES.has(value as RwaAssetType)) throw new RwaApiError(400, "Invalid asset type.");
  return value as RwaAssetType;
}

export async function getRwaMarkets(input: RwaMarketsParams = {}): Promise<RwaMarketsResult> {
  const assetType = validAssetType(input.assetType);
  const page = input.page ?? 1;
  const perPage = input.perPage ?? 50;
  const order = input.order ?? "market_cap_desc";
  const priceChangePercentage = input.priceChangePercentage ?? "24h,7d";
  if (!Number.isInteger(page) || page < 1 || page > 10_000) throw new RwaApiError(400, "Page must be a positive integer.");
  if (!Number.isInteger(perPage) || perPage < 1 || perPage > 250) throw new RwaApiError(400, "Page size must be between 1 and 250.");
  if (!SORT_ORDERS.has(order)) throw new RwaApiError(400, "Invalid sort order.");
  const periods = priceChangePercentage.split(",").map((period) => period.trim()).filter(Boolean);
  if (!periods.length || periods.length !== new Set(periods).size || periods.some((period) => !PRICE_CHANGE_PERIODS.has(period))) {
    throw new RwaApiError(400, "Invalid price change timeframes.");
  }
  if (input.ids && (input.ids.length > 250 || input.ids.some((id) => !/^[\w.-]{1,100}$/.test(id)))) {
    throw new RwaApiError(400, "IDs must contain at most 250 valid RWA IDs.");
  }
  const params = new URLSearchParams({
    order, per_page: String(perPage), page: String(page), sparkline: String(input.sparkline ?? true),
    price_change_percentage: periods.join(","),
  });
  if (assetType) params.set("asset_type", assetType);
  if (input.ids?.length) params.set("ids", [...new Set(input.ids)].join(","));
  const data = await coingeckoRequest<unknown>("/rwas/markets", params, 60);
  if (!Array.isArray(data) || data.some((item) => !item || typeof item !== "object" || typeof item.id !== "string" || typeof item.name !== "string" || !item.tokenized_market_data)) {
    throw new RwaApiError(502, "CoinGecko returned an unexpected RWA market response.");
  }
  return { data: data as RwaMarketItem[], page, perPage };
}

export async function getRwaList(assetType?: string): Promise<RwaListItem[]> {
  const type = validAssetType(assetType);
  const params = new URLSearchParams();
  if (type) params.set("asset_type", type);
  const data = await coingeckoRequest<unknown>("/rwas/list", params, 3600);
  if (!Array.isArray(data) || data.some((item) => !item || typeof item !== "object" || typeof item.id !== "string" || typeof item.name !== "string")) {
    throw new RwaApiError(502, "CoinGecko returned an unexpected RWA list response.");
  }
  return data as RwaListItem[];
}

export async function getRwaById(id: string): Promise<RwaDetail> {
  if (!/^[\w.-]{1,100}$/.test(id)) throw new RwaApiError(400, "Invalid RWA ID.");
  const params = new URLSearchParams({ tokens: "true", tokenized_market_data: "true", perps_market_data: "true", sparkline: "true" });
  const data = await coingeckoRequest<unknown>(`/rwas/${encodeURIComponent(id)}`, params, 60);
  if (!data || typeof data !== "object" || typeof (data as Record<string, unknown>).id !== "string" || typeof (data as Record<string, unknown>).name !== "string") {
    throw new RwaApiError(502, "CoinGecko returned an unexpected RWA detail response.");
  }
  return data as RwaDetail;
}
