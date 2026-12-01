import "server-only";
import { coingeckoRequest, CoinGeckoApiError } from "./client";
import type {
  NftCollectionDetail,
  NftCollectionListItem,
  NftListOrder,
  NftListParams,
  NftTopCollection,
  TrendingNftItem,
  TrendingSearchResponse,
} from "./nft-types";

const ORDERS = new Set<NftListOrder>([
  "h24_volume_usd_desc", "h24_volume_usd_asc", "h24_volume_native_desc", "h24_volume_native_asc",
  "floor_price_native_desc", "floor_price_native_asc", "market_cap_native_desc", "market_cap_native_asc",
  "market_cap_usd_desc", "market_cap_usd_asc",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export async function getNftCollections(input: NftListParams = {}): Promise<NftCollectionListItem[]> {
  const page = input.page ?? 1;
  const perPage = input.perPage ?? 50;
  const order = input.order;
  if (!Number.isInteger(page) || page < 1 || page > 10_000) throw new CoinGeckoApiError(400, "Page must be a positive integer.");
  if (!Number.isInteger(perPage) || perPage < 1 || perPage > 250) throw new CoinGeckoApiError(400, "Page size must be between 1 and 250.");
  if (order && !ORDERS.has(order)) throw new CoinGeckoApiError(400, "Invalid NFT collection sort order.");
  const params = new URLSearchParams({ page: String(page), per_page: String(perPage) });
  if (order) params.set("order", order);
  const data = await coingeckoRequest<unknown>("/nfts/list", params, 3600);
  if (!Array.isArray(data) || data.some((item) => !isRecord(item) || typeof item.id !== "string" || typeof item.name !== "string" || !(item.contract_address == null || typeof item.contract_address === "string") || !(item.asset_platform_id == null || typeof item.asset_platform_id === "string") || !(item.symbol == null || typeof item.symbol === "string"))) {
    throw new CoinGeckoApiError(502, "CoinGecko returned an unexpected NFT collection list.");
  }
  return data as NftCollectionListItem[];
}

export async function getNftCollectionDetails(id: string): Promise<NftCollectionDetail> {
  if (!/^[\w.-]{1,120}$/.test(id)) throw new CoinGeckoApiError(400, "Invalid NFT collection ID.");
  const data = await coingeckoRequest<unknown>(`/nfts/${encodeURIComponent(id)}`, undefined, 3600);
  if (!isRecord(data) || typeof data.id !== "string" || typeof data.name !== "string") {
    throw new CoinGeckoApiError(502, "CoinGecko returned unexpected NFT collection details.");
  }
  return data as unknown as NftCollectionDetail;
}

export async function getTrendingNfts(): Promise<TrendingNftItem[]> {
  const data = await coingeckoRequest<unknown>("/search/trending", undefined, 600);
  if (!isRecord(data) || !Array.isArray(data.nfts) || data.nfts.some((item) => !isRecord(item) || typeof item.id !== "string" || typeof item.name !== "string")) {
    throw new CoinGeckoApiError(502, "CoinGecko returned an unexpected trending NFT response.");
  }
  return data.nfts as TrendingNftItem[];
}

export async function getNftCollectionsWithDetails(collections: NftCollectionListItem[], limit = 10): Promise<NftTopCollection[]> {
  if (!Number.isInteger(limit) || limit < 1 || limit > 20 || collections.length > limit) throw new CoinGeckoApiError(400, "Collection detail limit must be between 1 and 20.");
  const results: NftTopCollection[] = new Array(collections.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(3, collections.length) }, async () => {
    while (next < collections.length) {
      const index = next++;
      try {
        results[index] = { collection: collections[index], detail: await getNftCollectionDetails(collections[index].id) };
      } catch {
        results[index] = { collection: collections[index], detail: null };
      }
    }
  });
  await Promise.all(workers);
  return results;
}

export async function getTopNftCollections(params: NftListParams = {}, limit = 10): Promise<NftTopCollection[]> {
  if (!Number.isInteger(limit) || limit < 1 || limit > 20) throw new CoinGeckoApiError(400, "Top collection detail limit must be between 1 and 20.");
  const collections = (await getNftCollections({ ...params, perPage: Math.min(params.perPage ?? limit, limit) })).slice(0, limit);
  return getNftCollectionsWithDetails(collections, limit);
}
