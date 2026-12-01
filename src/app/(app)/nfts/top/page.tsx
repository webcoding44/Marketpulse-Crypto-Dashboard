import type { Metadata } from "next";
import { NftTopView, NftErrorView } from "@/features/nfts/nft-explorer";
import { getTopNftCollections } from "@/lib/coingecko/nft-service";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import type { NftListOrder } from "@/lib/coingecko/nft-types";

export const metadata: Metadata = { title: "Top NFT Collections" };

const orders: NftListOrder[] = ["market_cap_usd_desc", "market_cap_usd_asc", "h24_volume_usd_desc", "h24_volume_usd_asc", "floor_price_native_desc", "floor_price_native_asc"];
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const page = Number(query.page ?? 1);
  const requestedSize = Number(query.per_page ?? 10);
  const perPage = requestedSize === 20 ? 20 : 10;
  const candidate = typeof query.order === "string" ? query.order as NftListOrder : "market_cap_usd_desc";
  const order = orders.includes(candidate) ? candidate : "market_cap_usd_desc";
  let items = [] as Awaited<ReturnType<typeof getTopNftCollections>>;
  let errorMessage: string | undefined;
  try {
    items = await getTopNftCollections({ page, perPage, order }, perPage);
  } catch (error) {
    errorMessage = error instanceof CoinGeckoApiError ? error.message : "Top collection data is temporarily unavailable.";
  }
  return errorMessage ? <NftErrorView message={errorMessage} retryHref="/nfts/top" /> : <NftTopView items={items} page={page} perPage={perPage} order={order} />;
}
