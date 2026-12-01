import type { Metadata } from "next";
import { PoolsExplorer } from "@/features/defi/onchain-explorer";
import { findNetwork } from "@/features/defi/network-options";
import { getDexesByNetwork, getNewPools, getOnchainNetworks, getTopPools, getTrendingPools, searchOnchainPools } from "@/lib/coingecko/onchain-service";
import type { OnchainDex, OnchainPool, PoolSort, PoolView } from "@/lib/coingecko/onchain-types";

export const metadata: Metadata = { title: "DEX Pools" };
type SearchParams = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const networks = await getOnchainNetworks();
  const selectedId = first(params.network) ?? "all";
  const selectedNetwork = findNetwork(networks, selectedId === "all" ? undefined : selectedId);
  const invalidNetwork = selectedId !== "all" && !selectedNetwork;
  const requestedView = first(params.view);
  const view: PoolView = requestedView === "new" || requestedView === "trending" ? requestedView : "top";
  const sortValue = first(params.sort);
  const sort: PoolSort = sortValue === "h24_tx_count_desc" ? sortValue : "h24_volume_usd_desc";
  const page = Math.max(1, Math.min(10, Number.parseInt(first(params.page) ?? "1", 10) || 1));
  const queryText = (first(params.q) ?? "").trim().slice(0, 100);
  const dexId = first(params.dex);
  let pools: OnchainPool[] = [];
  let dexes: OnchainDex[] = [];
  if (!invalidNetwork) {
    const networkId = selectedId === "all" ? undefined : selectedNetwork?.id;
    const poolRequest = queryText
      ? searchOnchainPools(queryText, networkId, page)
      : selectedId === "all"
        ? view === "new" ? getNewPools(undefined, page) : getTrendingPools({ page, duration: "24h" })
        : view === "new"
          ? getNewPools(networkId, page)
          : view === "trending"
            ? getTrendingPools({ page, duration: "24h", networkId })
            : getTopPools(networkId ?? "", { page, sort, dex: dexId });
    const results = await Promise.allSettled([
      poolRequest,
      selectedNetwork ? getDexesByNetwork(selectedNetwork.id) : Promise.resolve([]),
    ]);
    if (results[0].status === "rejected") throw results[0].reason;
    pools = results[0].value;
    dexes = results[1].status === "fulfilled" ? results[1].value : [];
  }
  return <PoolsExplorer key={`${selectedId}:${sort}:${dexId ?? ""}`} networks={networks} selectedId={selectedId} selectedNetwork={selectedNetwork} pools={pools} dexes={dexes} view={view} page={page} sort={sort} dexId={dexId} queryText={queryText} invalidNetwork={invalidNetwork} />;
}
