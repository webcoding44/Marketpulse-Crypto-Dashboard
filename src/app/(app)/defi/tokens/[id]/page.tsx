import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TokenDetailView } from "@/features/defi/defi-views";
import { LiveTokenDetail } from "@/features/defi/onchain-detail-views";
import { getOnchainToken } from "@/lib/mock-data/defi";
import { getOnchainNetworks } from "@/lib/coingecko/onchain-service";
import { getOnchainToken as getLiveToken, getOnchainTokenInfo, getRecentlyUpdatedTokens, getTokenPools } from "@/lib/coingecko/onchain-service";

export const metadata: Metadata = { title: "Token Details" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id.includes("__")) {
    const [networkId, address] = id.split("__", 2);
    if (!networkId || !address) notFound();
    const [tokenResult, networkResult, metadataResult, poolsResult, infoResult] = await Promise.allSettled([
      getLiveToken(networkId, address), getOnchainNetworks(), getRecentlyUpdatedTokens(networkId), getTokenPools(networkId, address), getOnchainTokenInfo(networkId, address),
    ]);
    if (tokenResult.status === "rejected") throw tokenResult.reason;
    if (!tokenResult.value) notFound();
    const networks = networkResult.status === "fulfilled" ? networkResult.value : [];
    const metadata = metadataResult.status === "fulfilled" ? metadataResult.value.find((token) => token.address.toLowerCase() === address.toLowerCase()) ?? null : null;
    return <LiveTokenDetail token={tokenResult.value} metadata={metadata} pools={poolsResult.status === "fulfilled" ? poolsResult.value : []} networkName={networks.find((network) => network.id === networkId)?.name ?? networkId} info={infoResult.status === "fulfilled" ? infoResult.value : null} />;
  }
  const item = getOnchainToken(id);
  if (!item) notFound();
  return <TokenDetailView token={item} />;
}
