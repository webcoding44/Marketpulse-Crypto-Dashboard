import type { OnchainNetwork } from "@/lib/coingecko/onchain-types";

export interface NetworkOption extends OnchainNetwork { label: string; color: string }

const requested: { label: string; color: string; match: RegExp }[] = [
  { label: "Ethereum", color: "#627EEA", match: /ethereum|^eth$/i },
  { label: "Solana", color: "#9945FF", match: /solana|^sol$/i },
  { label: "BNB Chain", color: "#F3BA2F", match: /bnb|binance.*smart.*chain|^bsc$/i },
  { label: "Base", color: "#0052FF", match: /^base$/i },
  { label: "Arbitrum", color: "#28A0F0", match: /^arbitrum/i },
  { label: "Polygon", color: "#8247E5", match: /polygon|matic/i },
  { label: "Optimism", color: "#FF0420", match: /optimism|^op$/i },
  { label: "Avalanche", color: "#E84142", match: /avalanche|^avax$/i },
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
