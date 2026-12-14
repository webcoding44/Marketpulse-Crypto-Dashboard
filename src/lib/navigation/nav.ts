import { ArrowLeftRight, CandlestickChart, Coins, Image as ImageIcon, Landmark, LayoutDashboard, Layers, LifeBuoy, Search, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { NavGroup, NavLeaf } from "@/types";

export const NAV_TOP: (NavLeaf & { icon: LucideIcon })[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Global Search", href: "/discover", icon: Search },
  { label: "Help Center", href: "/help", icon: LifeBuoy },
];

export const NAV_GROUPS: NavGroup[] = [
  {
    id: "markets", label: "Markets", icon: Coins, href: "/markets", match: ["/markets"],
    children: [],
  },
  { id: "exchanges", label: "Exchanges", icon: ArrowLeftRight, href: "/markets/exchanges", match: ["/markets/exchanges", "/exchanges"], children: [] },
  { id: "derivatives", label: "Derivatives", icon: CandlestickChart, href: "/markets/derivatives", match: ["/markets/derivatives", "/derivatives"], children: [] },
  {
    id: "defi", label: "DeFi & On-chain", icon: Layers, href: "/defi", match: ["/defi"],
    children: [],
  },
  { id: "nfts", label: "NFT Explorer", icon: ImageIcon, href: "/nfts", match: ["/nfts"], children: [] },
  { id: "rwa", label: "Real World Assets", icon: Landmark, href: "/rwa", match: ["/rwa"], children: [] },
  {
    id: "wallet", label: "Wallet Explorer", icon: Wallet, href: "/wallet-explorer", match: ["/wallet-explorer", "/portfolio"],
    children: [
      { label: "Holdings", href: "/wallet-explorer/holdings" },
      { label: "Transactions", href: "/wallet-explorer/transactions" },
      { label: "Transfers", href: "/wallet-explorer/transfers" },
      { label: "Profit & Loss", href: "/wallet-explorer/pnl" },
    ],
  },
  {
    id: "treasury", label: "Treasury Tracker", icon: Landmark, href: "/treasury", match: ["/treasury"],
    children: [
      { label: "Public companies", href: "/treasury/companies" },
      { label: "Government holdings", href: "/treasury/governments" },
    ],
  },
];

export function isLeafActive(leaf: NavLeaf, pathname: string, search = ""): boolean {
  if (leaf.pattern) return leaf.pattern.test(pathname);
  const [href, query] = leaf.href.split("?");
  if (pathname !== href) return false;
  const actual = new URLSearchParams(search);
  if (!query) return actual.size === 0 || (actual.size === 1 && actual.get("tab") === "all");
  const expected = new URLSearchParams(query);
  return [...expected].every(([key, value]) => actual.get(key) === value);
}

export function findGroup(pathname: string): NavGroup | undefined {
  return NAV_GROUPS
    .filter((g) => g.match.some((m) => pathname === m || pathname.startsWith(`${m}/`)))
    .sort((a, b) => Math.max(...b.match.map((m) => m.length)) - Math.max(...a.match.map((m) => m.length)))[0];
}

export const CRUMB_LABELS: Record<string, { label: string; href?: string }> = {
  dashboard: { label: "Overview" }, markets: { label: "Markets", href: "/markets" }, coins: { label: "Coins", href: "/markets" },
  exchanges: { label: "Exchanges", href: "/markets/exchanges" }, derivatives: { label: "Derivatives", href: "/markets/derivatives" },
  defi: { label: "DeFi & On-chain", href: "/defi" }, nfts: { label: "NFT Explorer", href: "/nfts" }, rwa: { label: "Real World Assets", href: "/rwa" },
  "wallet-explorer": { label: "Wallet Explorer", href: "/wallet-explorer" }, treasury: { label: "Treasury", href: "/treasury" },
  discover: { label: "Global Search", href: "/discover" }, pnl: { label: "Profit & Loss" },
  dex: { label: "DEX Markets" }, etfs: { label: "Tokenized ETFs" }, stocks: { label: "Tokenized Stocks" }, commodities: { label: "Tokenized Commodities" },
  governments: { label: "Government Holdings" }, companies: { label: "Public Companies" }, help: { label: "Help Center" },
};
