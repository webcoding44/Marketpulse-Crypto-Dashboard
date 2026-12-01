import type { Metadata } from "next";
import { DefiOverviewLive } from "@/features/defi/onchain-explorer";
import { getGlobalDefiData, getNewPools, getOnchainNetworks, getTrendingPools } from "@/lib/coingecko/onchain-service";

export const metadata: Metadata = { title: "DeFi Overview" };

export default async function Page() {
  const [globalResult, networkResult, trendingResult, newPoolsResult] = await Promise.allSettled([
    getGlobalDefiData(), getOnchainNetworks(), getTrendingPools({ duration: "24h" }), getNewPools(),
  ]);
  const errorMessages = [globalResult, networkResult, trendingResult, newPoolsResult].flatMap((result) => result.status === "rejected" ? ["Some CoinGecko DeFi data is temporarily unavailable; available sections are still shown."] : []);
  return <DefiOverviewLive
    global={globalResult.status === "fulfilled" ? globalResult.value : null}
    networks={networkResult.status === "fulfilled" ? networkResult.value : []}
    trendingPools={trendingResult.status === "fulfilled" ? trendingResult.value : []}
    newPools={newPoolsResult.status === "fulfilled" ? newPoolsResult.value : []}
    networksUnavailable={networkResult.status === "rejected"}
    errorMessages={[...new Set(errorMessages)]}
  />;
}
