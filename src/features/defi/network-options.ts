import type { OnchainNetwork } from "@/lib/coingecko/onchain-types";

export interface NetworkOption extends OnchainNetwork { label: string; color: string }

const requested: { label: string; color: string; match: RegExp }[] = [
  { label: "Ethereum", color: "var(--palette-ethereum)", match: /ethereum|^eth$/i },
  { label: "Solana", color: "var(--palette-solana)", match: /solana|^sol$/i },
  { label: "BNB Chain", color: "var(--palette-bnb)", match: /bnb|binance.*smart.*chain|^bsc$/i },
  { label: "Base", color: "var(--palette-base)", match: /^base$/i },
  { label: "Arbitrum", color: "var(--palette-arbitrum)", match: /^arbitrum/i },
  { label: "Polygon", color: "var(--palette-polygon)", match: /polygon|matic/i },
  { label: "Optimism", color: "var(--palette-optimism)", match: /optimism|^op$/i },
  { label: "Avalanche", color: "var(--palette-avalanche)", match: /avalanche|^avax$/i },
];

export function networkOptions(networks: OnchainNetwork[]): NetworkOption[] {
  return requested.flatMap((candidate) => {
    const match = networks.find((network) => candidate.match.test(network.name) || candidate.match.test(network.id));
    return match ? [{ ...match, label: candidate.label, color: candidate.color }] : [];
  });
}

export function findNetwork(networks: OnchainNetwork[], id: string | undefined): OnchainNetwork | undefined {
  return id ? networks.find((network) => network.id === id) : undefined;
}
