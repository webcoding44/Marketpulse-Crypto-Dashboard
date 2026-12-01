export interface OnchainNetwork {
  id: string;
  name: string;
  platformId: string | null;
  imageUrl: string | null;
}

export interface GlobalDefiData {
  defiMarketCap: number | null;
  ethMarketCap: number | null;
  defiToEthRatio: number | null;
  tradingVolume24h: number | null;
  defiDominance: number | null;
  topCoinName: string | null;
  topCoinDefiDominance: number | null;
}

export interface OnchainDex {
  id: string;
  name: string;
  imageUrl: string | null;
}

export interface OnchainPool {
  id: string;
  address: string;
  name: string;
  networkId: string;
  networkName: string | null;
  dexId: string | null;
  dexName: string | null;
  baseTokenAddress: string | null;
  baseTokenName: string | null;
  baseTokenSymbol: string | null;
  baseTokenImage: string | null;
  quoteTokenAddress: string | null;
  quoteTokenName: string | null;
  quoteTokenSymbol: string | null;
  quoteTokenImage: string | null;
  basePriceUsd: number | null;
  quotePriceUsd: number | null;
  priceChange1h: number | null;
  priceChange24h: number | null;
  volume24h: number | null;
  reserveUsd: number | null;
  fdvUsd: number | null;
  marketCapUsd: number | null;
  transactions24h: number | null;
  createdAt: string | null;
}

export interface RecentlyUpdatedToken {
  id: string;
  address: string;
  networkId: string;
  networkName: string | null;
  name: string | null;
  symbol: string | null;
  imageUrl: string | null;
  decimals: number | null;
  coinId: string | null;
  score: number | null;
  updatedAt: string | null;
}

export interface OnchainTokenMarket {
  id: string;
  address: string;
  name: string | null;
  symbol: string | null;
  imageUrl: string | null;
  priceUsd: number | null;
  marketCapUsd: number | null;
  fdvUsd: number | null;
  totalSupply: number | null;
  normalizedTotalSupply: number | null;
  volume24hUsd: number | null;
  reserveUsd: number | null;
  lastTradeAt: string | null;
}

export interface OnchainTrade {
  id: string;
  txHash: string | null;
  kind: string | null;
  volumeUsd: number | null;
  timestamp: string | null;
  anomalous: boolean;
}

export type PoolSort = "h24_volume_usd_desc" | "h24_tx_count_desc";
export type PoolView = "top" | "trending" | "new";
export interface OhlcvPoint { time: number; open: number; high: number; low: number; close: number; volume: number }
