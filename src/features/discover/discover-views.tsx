"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { Compass, TrendingUp } from "lucide-react";
import { COINS, MARKET_CATEGORIES } from "@/lib/mock-data/coins";
import { EXCHANGES } from "@/lib/mock-data/exchanges";
import { ONCHAIN_TOKENS, POOLS } from "@/lib/mock-data/defi";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Tabs } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchInput } from "@/components/shared/search-input";
import { CoinLogo } from "@/components/shared/coin-logo";
import { PriceChangeIndicator } from "@/components/shared/price-change-indicator";
import { CryptoTable } from "@/features/markets/crypto-table";
import { ExchangeTable } from "@/features/exchanges/exchange-table";
import { PoolsTable, TokensTable } from "@/features/defi/defi-tables";
import { usdCompact } from "@/lib/utils";

function Hero({ q, setQ, placeholder, chips, children }: { q: string; setQ: (v: string) => void; placeholder: string; chips?: string[]; children?: ReactNode }) {
  return (
    <Card className="relative overflow-hidden p-6 sm:p-8">
      <div className="pointer-events-none absolute -left-10 -top-20 size-72 rounded-full bg-primary/10 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-10 -bottom-24 size-72 rounded-full bg-accent/10 blur-3xl" aria-hidden />
      <div className="relative mx-auto max-w-2xl text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary"><Compass className="size-6" /></span>
        <h2 className="mt-4 text-xl font-semibold tracking-tight text-ink">What are you looking for?</h2>
        <SearchInput size="lg" value={q} onChange={setQ} placeholder={placeholder} className="mt-5 text-left" />
        {chips && <div className="mt-4 flex flex-wrap justify-center gap-2">{chips.map((c) => <button key={c} type="button" onClick={() => setQ(c)} className="rounded-full border border-line bg-card px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-primary/40 hover:text-primary">{c}</button>)}</div>}
        {children}
      </div>
    </Card>
  );
}

export function DiscoverCoinsView() {
  const [preset, setPreset] = useState("all");
  const coins = useMemo(() => {
    switch (preset) {
      case "under1": return COINS.filter((c) => c.price < 1 && !c.stable);
      case "volume": return [...COINS].filter((c) => !c.stable).sort((a, b) => b.volume / b.marketCap - a.volume / a.marketCap).slice(0, 20);
      case "large": return COINS.filter((c) => c.marketCap > 20e9);
      case "small": return COINS.filter((c) => c.marketCap < 5e9);
      case "movers": return COINS.filter((c) => Math.abs(c.c24h) >= 4);
      default: return COINS;
    }
  }, [preset]);
  return (
    <div className="space-y-6">
      <PageHeader title="Discover Coins" description="Find your next asset with smart presets, category filters and performance screens." />
      <Card className="p-4"><Tabs variant="pill" ariaLabel="Presets" value={preset} onChange={setPreset} items={[{ id: "all", label: "All coins" }, { id: "under1", label: "Under $1" }, { id: "volume", label: "High volume / cap" }, { id: "large", label: "Large cap" }, { id: "small", label: "Small cap" }, { id: "movers", label: "Big movers" }]} /></Card>
      <CryptoTable key={preset} coins={coins} pageSize={10} />
    </div>
  );
}

export function DiscoverTokensView() {
  const [q, setQ] = useState("");
  const rows = ONCHAIN_TOKENS.filter((t) => (t.name + t.symbol + t.address).toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-6">
      <PageHeader title="Discover Tokens" description="Explore on-chain tokens by network, liquidity and holder growth." />
      <Hero q={q} setQ={setQ} placeholder="Token name, symbol or contract address" chips={["WETH", "PEPE", "BONK", "0xâ€¦"]} />
      <Card className="overflow-hidden"><TokensTable tokens={rows} /></Card>
    </div>
  );
}

export function DiscoverCategoriesView() {
  const [q, setQ] = useState("");
  const rows = MARKET_CATEGORIES.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-6">
      <PageHeader title="Discover Categories" description="Browse crypto sectors and narratives." />
      <Hero q={q} setQ={setQ} placeholder="Search categories, e.g. AI, DeFi, Layer 2" chips={["AI", "DeFi", "Meme", "Layer 2"]} />
      {rows.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((c) => (
            <Link key={c.name} href="/markets/categories" className="group">
              <Card className="p-5 transition-all group-hover:-translate-y-0.5 group-hover:shadow-pop">
                <div className="flex items-center justify-between"><h3 className="text-[15px] font-semibold text-ink">{c.name}</h3><PriceChangeIndicator value={c.change} /></div>
                <div className="mt-4 flex items-end justify-between"><div><div className="text-xs text-muted">Market cap</div><div className="text-xl font-semibold tabular-nums text-ink">{usdCompact(c.marketCap)}</div></div><span className="flex -space-x-2">{c.top.map((s) => <span key={s} className="rounded-full ring-2 ring-card"><CoinLogo symbol={s} color={COINS.find((x) => x.symbol === s)?.color ?? "var(--palette-series-purple)"} size={28} /></span>)}</span></div>
                <div className="mt-4 border-t border-line pt-3 text-xs text-muted">{c.coins} coins Â· Vol {usdCompact(c.volume)}</div>
              </Card>
            </Link>
          ))}
        </div>
      ) : <Card><EmptyState title="No categories found" description="Try a different keyword." /></Card>}
    </div>
  );
}

export function DiscoverExchangesView() {
  return (
    <div className="space-y-6">
      <PageHeader title="Discover Exchanges" description="Compare venues by trust, liquidity and listed assets." />
      <ExchangeTable exchanges={EXCHANGES} pageSize={8} />
    </div>
  );
}

export function DiscoverPoolsView() {
  const [q, setQ] = useState("");
  const [chip, setChip] = useState("all");
  const rows = POOLS.filter((p) => `${p.base}/${p.quote}`.toLowerCase().includes(q.toLowerCase()) && (chip === "all" || (chip === "new" ? p.ageH < 168 : chip === "deep" ? p.liquidity > 50e6 : p.c24h > 5)));
  return (
    <div className="space-y-6">
      <PageHeader title="Discover On-chain Pools" description="Surface new, deep and fast-moving liquidity pools." />
      <Hero q={q} setQ={setQ} placeholder="Search pair, e.g. SOL/USDC" chips={["WETH", "SOL", "PEPE"]}>
        <div className="mt-5 flex justify-center"><Tabs ariaLabel="Pool filter" value={chip} onChange={setChip} items={[{ id: "all", label: "All" }, { id: "new", label: "New < 7d" }, { id: "deep", label: "Deep liquidity" }, { id: "hot", label: "Gainers > 5%" }]} /></div>
      </Hero>
      <Card className="overflow-hidden"><PoolsTable pools={rows} pageSize={10} /></Card>
    </div>
  );
}

