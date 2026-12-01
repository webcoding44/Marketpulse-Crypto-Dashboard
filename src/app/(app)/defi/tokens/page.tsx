import type { Metadata } from "next";
import { TokensExplorer } from "@/features/defi/onchain-explorer";
import { findNetwork } from "@/features/defi/network-options";
import { getMultipleOnchainTokens, getOnchainNetworks, getOnchainToken, getRecentlyUpdatedTokens, searchOnchainPools } from "@/lib/coingecko/onchain-service";
import type { OnchainPool, OnchainTokenMarket } from "@/lib/coingecko/onchain-types";

export const metadata: Metadata = { title: "Recently Updated Onchain Tokens" };
type SearchParams = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const networks = await getOnchainNetworks();
  const selectedId = first(params.network) ?? "all";
  const selectedNetwork = findNetwork(networks, selectedId === "all" ? undefined : selectedId);
  const invalidNetwork = selectedId !== "all" && !selectedNetwork;
  const page = Math.max(1, Math.min(10, Number.parseInt(first(params.page) ?? "1", 10) || 1));
  const queryText = (first(params.q) ?? "").trim().slice(0, 100);
  const isAddress = /^[a-zA-Z0-9]{20,128}$/.test(queryText);
  const tokens = invalidNetwork || isAddress ? [] : await getRecentlyUpdatedTokens(selectedNetwork?.id, page);
  let marketData: OnchainTokenMarket[] = [];
  let marketDataUnavailable = false;
  let directToken: OnchainTokenMarket | null = null;
  let poolSearchResults: OnchainPool[] = [];
  let addressLookupUnavailable = false;
  if (selectedNetwork && isAddress) {
    const result = await Promise.allSettled([getOnchainToken(selectedNetwork.id, queryText)]);
    if (result[0].status === "fulfilled") directToken = result[0].value;
    else addressLookupUnavailable = true;
  } else if (selectedId === "all" && isAddress) {
    const result = await Promise.allSettled([searchOnchainPools(queryText, undefined, 1)]);
    if (result[0].status === "fulfilled") poolSearchResults = result[0].value;
    else addressLookupUnavailable = true;
  }
  if (selectedNetwork && tokens.length && !isAddress) {
    const validAddresses = tokens.slice(0, 30).map((token) => token.address).filter((address) => /^[a-zA-Z0-9]{20,128}$/.test(address));
    if (validAddresses.length) {
      const result = await Promise.allSettled([getMultipleOnchainTokens(selectedNetwork.id, validAddresses)]);
      if (result[0].status === "fulfilled") marketData = result[0].value;
      else marketDataUnavailable = true;
    }
  }
  return <TokensExplorer key={queryText} networks={networks} selectedId={selectedId} tokens={tokens} marketData={marketData} directToken={directToken} poolSearchResults={poolSearchResults} marketDataUnavailable={marketDataUnavailable} addressLookupUnavailable={addressLookupUnavailable} invalidNetwork={invalidNetwork} page={page} queryText={queryText} />;
}
