import { COINS } from "@/lib/mock-data/coins";

export const OVERVIEW_STATS = [
  { label: "Total market cap", value: "$2.48T", change: 2.45, color: "blue", icon: "market-cap", points: [17, 21, 18, 24, 20, 25, 31, 28, 35, 33, 39, 43, 40, 47, 45, 53, 49, 58, 61, 57, 66, 70] },
  { label: "24h trading volume", value: "$84.6B", change: 5.28, color: "violet", icon: "volume", points: [18, 22, 20, 18, 26, 23, 31, 28, 39, 34, 38, 36, 44, 41, 49, 46, 55, 52, 60, 57, 68, 72] },
  { label: "BTC dominance", value: "57.8%", change: 0.42, color: "orange", icon: "btc", points: [43, 40, 45, 44, 48, 46, 51, 49, 47, 53, 50, 56, 54, 59, 56, 61, 58, 64, 61, 66, 63, 69] },
  { label: "ETH dominance", value: "12.4%", change: -0.18, color: "indigo", icon: "eth", points: [68, 64, 67, 60, 63, 58, 61, 56, 59, 54, 57, 50, 54, 48, 53, 47, 49, 44, 48, 42, 45, 39] },
] as const;

export const FEATURED_IDS = ["bitcoin", "ethereum", "solana", "bnb"];
export const MARKET_ASSETS = COINS.slice(0, 10);
export const TRENDING_IDS = ["solana", "dogecoin", "render", "pepe", "near-protocol"];

export const MARKET_CATEGORIES = [
  { name: "DeFi", symbol: "DEF", marketCap: "$96.4B", change: 3.2, icon: "defi", color: "var(--palette-defi)", coins: "312 assets" },
  { name: "Layer 1", symbol: "L1", marketCap: "$1.68T", change: 2.4, icon: "layer1", color: "var(--palette-layer-one)", coins: "186 assets" },
  { name: "Layer 2", symbol: "L2", marketCap: "$38.2B", change: -0.9, icon: "layer2", color: "var(--palette-layer-two)", coins: "74 assets" },
  { name: "Meme coins", symbol: "MEME", marketCap: "$61.5B", change: 8.4, icon: "meme", color: "var(--palette-meme)", coins: "428 assets" },
  { name: "Artificial intelligence", symbol: "AI", marketCap: "$28.9B", change: 5.7, icon: "ai", color: "var(--palette-ai)", coins: "136 assets" },
  { name: "Gaming", symbol: "GAME", marketCap: "$18.7B", change: 1.8, icon: "gaming", color: "var(--palette-gaming)", coins: "204 assets" },
  { name: "Stablecoins", symbol: "USD", marketCap: "$168B", change: 0.02, icon: "stable", color: "var(--palette-stablecoin)", coins: "164 assets" },
  { name: "Real world assets", symbol: "RWA", marketCap: "$12.6B", change: 2.1, icon: "rwa", color: "var(--palette-rwa)", coins: "58 assets" },
] as const;

export const TOP_EXCHANGES = [
  { name: "Binance", symbol: "B", color: "var(--palette-exchange-binance)", volume: "$18.42B", score: 10, markets: 1_842 },
  { name: "Coinbase", symbol: "C", color: "var(--palette-exchange-coinbase)", volume: "$4.86B", score: 10, markets: 612 },
  { name: "Kraken", symbol: "K", color: "var(--palette-exchange-kraken)", volume: "$2.18B", score: 9, markets: 824 },
  { name: "OKX", symbol: "O", color: "var(--palette-slate)", volume: "$3.96B", score: 9, markets: 702 },
  { name: "Bybit", symbol: "B", color: "var(--palette-exchange-bybit)", volume: "$5.12B", score: 8, markets: 684 },
] as const;

export const DEFI_SNAPSHOT = {
  networks: [
    { name: "Ethereum", symbol: "ETH", tvl: "$58.2B", color: "var(--palette-ethereum)" },
    { name: "Solana", symbol: "SOL", tvl: "$6.8B", color: "var(--palette-solana)" },
    { name: "Arbitrum", symbol: "ARB", tvl: "$2.9B", color: "var(--palette-arbitrum)" },
  ],
  dexes: ["Uniswap V3", "Jupiter", "PancakeSwap"],
  volume: "$6.24B",
  volumeChange: 4.8,
  pools: ["WETH / USDC", "SOL / USDC", "WBTC / WETH"],
} as const;

