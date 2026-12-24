"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import { SearchInput } from "@/components/shared/search-input";
import { CoinLogo } from "@/components/shared/coin-logo";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ExchangeLogo } from "@/features/exchanges/exchange-table";
import { COINS, MARKET_CATEGORIES } from "@/lib/mock-data/coins";
import { EXCHANGES } from "@/lib/mock-data/exchanges";
import { ONCHAIN_TOKENS, POOLS } from "@/lib/mock-data/defi";
import { formatPrice, usdCompact } from "@/lib/utils";

type SearchResult = { key: string; label: string; detail: string; value?: string; href: string; icon?: ReactNode };

export function GlobalSearchView({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const term = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!term) return [];
    const coins: SearchResult[] = COINS.filter((coin) => `${coin.name} ${coin.symbol}`.toLowerCase().includes(term)).slice(0, 8).map((coin) => ({
      key: `coin-${coin.id}`, label: coin.name, detail: `${coin.symbol} · Cryptocurrency`, value: formatPrice(coin.price), href: `/coins/${coin.id}`, icon: <CoinLogo symbol={coin.symbol} color={coin.color} size={34} />,
    }));
    const tokens: SearchResult[] = ONCHAIN_TOKENS.filter((token) => `${token.name} ${token.symbol} ${token.address}`.toLowerCase().includes(term)).slice(0, 8).map((token) => ({
      key: `token-${token.id}`, label: token.name, detail: `${token.symbol} · ${token.network}`, value: formatPrice(token.price), href: `/defi/tokens/${token.id}`, icon: <CoinLogo symbol={token.symbol} color={token.color} size={34} />,
    }));
    const pools: SearchResult[] = POOLS.filter((pool) => `${pool.base} ${pool.quote} ${pool.dex} ${pool.network}`.toLowerCase().includes(term)).slice(0, 8).map((pool) => ({
      key: `pool-${pool.id}`, label: `${pool.base}/${pool.quote}`, detail: `${pool.dex} · ${pool.network}`, value: `Liquidity ${usdCompact(pool.liquidity)}`, href: `/defi/pools/${pool.id}`,
    }));
    const exchanges: SearchResult[] = EXCHANGES.filter((exchange) => exchange.name.toLowerCase().includes(term)).slice(0, 8).map((exchange) => ({
      key: `exchange-${exchange.id}`, label: exchange.name, detail: "Exchange", value: `Trust ${exchange.trust}`, href: `/exchanges/${exchange.id}`, icon: <ExchangeLogo name={exchange.name} color={exchange.color} size={34} />,
    }));
    const categories: SearchResult[] = MARKET_CATEGORIES.filter((category) => category.name.toLowerCase().includes(term)).slice(0, 8).map((category) => ({
      key: `category-${category.name}`, label: category.name, detail: "Market category", value: usdCompact(category.marketCap), href: "/markets/categories",
    }));
    return [...coins, ...tokens, ...pools, ...exchanges, ...categories];
  }, [term]);

  return (
    <div className="space-y-6">
      <PageHeader title="Global Search" description="Search across cryptocurrencies, on-chain tokens, liquidity pools, exchanges and market categories." />
      <Card className="p-4 sm:p-5">
        <SearchInput value={query} onChange={setQuery} size="lg" ariaLabel="Search markets and assets" placeholder="Search coins, tokens, pools, exchanges…" className="mx-auto max-w-3xl" />
      </Card>
      {!term ? (
        <Card><EmptyState icon={<Search />} title="Search the market" description="Enter an asset name, symbol, token address, pool pair, exchange or category." /></Card>
      ) : results.length === 0 ? (
        <Card><EmptyState icon={<Search />} title={`No results for “${query.trim()}”`} description="Check the spelling or try another name, symbol or address." /></Card>
      ) : (
        <Card className="overflow-hidden">
          <CardHeader title={`Search results (${results.length})`} icon={<Search />} />
          <ul className="divide-y divide-line">
            {results.map((result) => (
              <li key={result.key}>
                <Link href={result.href} className="flex min-h-16 items-center gap-3 px-4 py-3 transition-colors hover:bg-soft sm:px-5">
                  {result.icon ?? <span className="size-[34px] shrink-0 rounded-full bg-primary-soft" aria-hidden />}
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-ink">{result.label}</span><span className="block truncate text-xs text-muted">{result.detail}</span></span>
                  {result.value && <span className="shrink-0 text-right text-xs font-medium tabular-nums text-ink sm:text-sm">{result.value}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
