import { fakeAddress } from "./defi";
import { rng } from "@/lib/utils";

export const WALLET_ADDRESS = "0x71C7656EC7ab88b098defB751B7401B5f6d8976F";

export interface Holding {
  symbol: string;
  name: string;
  color: string;
  amount: number;
  price: number;
  c24h: number;
  cost: number;
}

export const WALLET_HOLDINGS: Holding[] = [
  { symbol: "ETH", name: "Ethereum", color: "var(--palette-color-627eea)", amount: 84.2, price: 3245.8, c24h: 2.41, cost: 2410 },
  { symbol: "USDC", name: "USD Coin", color: "var(--palette-color-2775ca)", amount: 128400, price: 1, c24h: 0, cost: 1 },
  { symbol: "WBTC", name: "Wrapped Bitcoin", color: "var(--palette-color-f7931a)", amount: 2.84, price: 62820, c24h: 1.9, cost: 48200 },
  { symbol: "LINK", name: "Chainlink", color: "var(--palette-color-2a5ada)", amount: 4200, price: 14.62, c24h: 3.82, cost: 9.4 },
  { symbol: "UNI", name: "Uniswap", color: "var(--palette-color-ff007a)", amount: 6800, price: 7.92, c24h: -2.8, cost: 9.1 },
  { symbol: "ARB", name: "Arbitrum", color: "var(--palette-color-28a0f0)", amount: 24000, price: 1.08, c24h: -0.9, cost: 1.34 },
  { symbol: "PEPE", name: "Pepe", color: "var(--palette-color-4c9a2a)", amount: 480000000, price: 0.00000842, c24h: 9.8, cost: 0.0000041 },
  { symbol: "AAVE", name: "Aave", color: "var(--palette-color-b6509e)", amount: 120, price: 98.4, c24h: 2.1, cost: 74 },
];

export const holdingValue = (h: Holding) => h.amount * h.price;
export const holdingPnl = (h: Holding) => h.amount * (h.price - h.cost);
export const holdingPnlPct = (h: Holding) => ((h.price - h.cost) / h.cost) * 100;

export const WALLET_TXS = Array.from({ length: 14 }, (_, i) => {
  const r = rng(i + 900);
  const types = ["Swap", "Transfer In", "Transfer Out", "Approve", "Stake", "Swap", "Contract Call"] as const;
  const type = types[i % types.length];
  const sym = ["ETH", "USDC", "LINK", "UNI", "WBTC"][i % 5];
  return {
    id: `wtx${i}`,
    hash: fakeAddress(`wt${i}`, 64),
    type,
    token: sym,
    amount: type === "Approve" ? 0 : +(r() * (sym === "USDC" ? 40000 : 40)).toFixed(2),
    usd: r() * 60000,
    counterparty: fakeAddress(`wc${i}`),
    fee: +(0.0008 + r() * 0.006).toFixed(4),
    status: i === 6 ? "Failed" : "Success",
    time: i < 3 ? `${i * 7 + 3} min ago` : i < 8 ? `${i - 1} h ago` : `${i - 6} d ago`,
  };
});

export const WALLET_TRANSFERS = Array.from({ length: 12 }, (_, i) => {
  const r = rng(i + 1300);
  const sym = ["USDC", "ETH", "LINK", "UNI", "ARB", "WBTC"][i % 6];
  const inbound = i % 3 !== 1;
  return {
    id: `tr${i}`,
    token: sym,
    direction: inbound ? ("In" as const) : ("Out" as const),
    amount: +(r() * (sym === "USDC" ? 50000 : 25)).toFixed(2),
    usd: r() * 80000,
    from: inbound ? fakeAddress(`tf${i}`) : "0x71C7…976F",
    to: inbound ? "0x71C7…976F" : fakeAddress(`tt${i}`),
    network: ["Ethereum", "Arbitrum", "Base", "Ethereum"][i % 4],
    time: `${i + 1} ${i < 6 ? "h" : "d"} ago`,
  };
});

