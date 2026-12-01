import type { Metadata } from "next";
import { NftCollectionsBrowser, NftErrorView } from "@/features/nfts/nft-explorer";
import { getNftCollections } from "@/lib/coingecko/nft-service";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import type { NftListOrder } from "@/lib/coingecko/nft-types";

export const metadata: Metadata = { title: "All Collections" };

const orders: NftListOrder[] = ["h24_volume_usd_desc", "h24_volume_usd_asc", "h24_volume_native_desc", "h24_volume_native_asc", "floor_price_native_desc", "floor_price_native_asc", "market_cap_native_desc", "market_cap_native_asc", "market_cap_usd_desc", "market_cap_usd_asc"];
const pageSizes = [20, 50, 100, 250];
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const page = Number(query.page ?? 1);
  const perPage = Number(query.per_page ?? 50);
  const candidate = typeof query.order === "string" ? query.order as NftListOrder : "market_cap_usd_desc";
  const order = orders.includes(candidate) ? candidate : "market_cap_usd_desc";
  let items = [] as Awaited<ReturnType<typeof getNftCollections>>;
  let errorMessage: string | undefined;
  try {
    items = await getNftCollections({ page, perPage, order });
  } catch (error) {
    errorMessage = error instanceof CoinGeckoApiError ? error.message : "CoinGecko collection metadata is temporarily unavailable.";
  }
  return errorMessage ? <NftErrorView message={errorMessage} retryHref="/nfts/collections" /> : <NftCollectionsBrowser items={items} page={page} perPage={perPage} order={order} pageSizeOptions={pageSizes} />;
}
