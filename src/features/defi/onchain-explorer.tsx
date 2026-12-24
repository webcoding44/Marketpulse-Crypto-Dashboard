"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Activity, ArrowRight, Droplets, Flame, TriangleAlert } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { MetricCard } from "@/components/shared/metric-card";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PriceChangeIndicator } from "@/components/shared/price-change-indicator";
import { CoinLogo } from "@/components/shared/coin-logo";
import { SearchInput } from "@/components/shared/search-input";
import { formatNumber, formatPrice, shortAddress, usdCompact } from "@/lib/utils";
import type { GlobalDefiData, OnchainDex, OnchainNetwork, OnchainPool, PoolSort, RecentlyUpdatedToken, OnchainTokenMarket, PoolView } from "@/lib/coingecko/onchain-types";
import { NetworkSelector } from "@/features/defi/network-selector";
import { networkOptions, type NetworkOption } from "@/features/defi/network-options";
import { DefiTabs } from "@/features/defi/defi-tabs";

type QueryParams = Record<string, string | string[] | undefined>;
const valueOrDash = (value: number | null, format: (n: number) => string) => value === null ? <span className="text-muted">—</span> : format(value);
const detailHref = (networkId: string, address: string) => `/defi/pools/${encodeURIComponent(`${networkId}__${address}`)}`;

function updateHref(pathname: string, current: URLSearchParams, patch: Record<string, string | undefined>) {
  const params = new URLSearchParams(current.toString());
  for (const [key, value] of Object.entries(patch)) value ? params.set(key, value) : params.delete(key);
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

function DebouncedPoolSearch({ initialValue }: { initialValue: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(initialValue);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (value.trim() === initialValue) return;
      router.replace(updateHref(pathname, new URLSearchParams(searchParams.toString()), { q: value.trim() || undefined, page: undefined }));
    }, 350);
    return () => window.clearTimeout(timer);
  }, [initialValue, pathname, router, searchParams, value]);
  return <SearchInput value={value} onChange={setValue} placeholder="Search pair, token, symbol or contract" className="w-full sm:w-[360px]" />;
}

function NetworkMark({ network }: { network: NetworkOption }) {
  return <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-soft text-xs font-bold" style={{ color: network.color }}>
    {network.imageUrl ? <Image src={network.imageUrl} alt="" width={36} height={36} unoptimized className="size-full object-contain" /> : network.label.slice(0, 2).toUpperCase()}
  </span>;
}

function PoolTable({ pools, compactEmpty = false, emptyTitle = "No pools available", emptyDescription = "CoinGecko returned no pools for this selection." }: { pools: OnchainPool[]; compactEmpty?: boolean; emptyTitle?: string; emptyDescription?: string }) {
  const columns: Column<OnchainPool>[] = [
    { key: "pool", header: "Pool", sticky: true, sort: (pool) => pool.name, render: (pool) => <Link href={detailHref(pool.networkId, pool.address)} className="flex min-w-48 items-center gap-2.5 hover:text-primary"><span className="flex -space-x-2"><CoinLogo symbol={(pool.baseTokenSymbol ?? "?").toUpperCase()} color="var(--palette-ethereum)" image={pool.baseTokenImage} size={28} /><CoinLogo symbol={(pool.quoteTokenSymbol ?? "?").toUpperCase()} color="var(--palette-usdc)" image={pool.quoteTokenImage} size={28} /></span><span className="min-w-0"><span className="block truncate font-semibold text-ink">{pool.name}</span><span className="text-[11px] text-muted">{pool.dexName ?? "Unknown DEX"}</span></span></Link> },
    { key: "net", header: "Network", sort: (pool) => pool.networkName ?? pool.networkId, render: (pool) => <span className="text-ink">{pool.networkName ?? (pool.networkId || "—")}</span> },
    { key: "price", header: "Base Price", align: "right", sort: (pool) => pool.basePriceUsd ?? -Infinity, className: "tabular-nums", render: (pool) => valueOrDash(pool.basePriceUsd, formatPrice) },
    { key: "change", header: "24h", align: "right", sort: (pool) => pool.priceChange24h ?? -Infinity, render: (pool) => pool.priceChange24h === null ? <span className="text-muted">—</span> : <PriceChangeIndicator value={pool.priceChange24h} variant="text" /> },
    { key: "volume", header: "Volume 24h", align: "right", sort: (pool) => pool.volume24h ?? -Infinity, className: "tabular-nums", render: (pool) => valueOrDash(pool.volume24h, usdCompact) },
    { key: "reserve", header: "Pool Reserve", align: "right", sort: (pool) => pool.reserveUsd ?? -Infinity, className: "tabular-nums", render: (pool) => valueOrDash(pool.reserveUsd, usdCompact) },
    { key: "txns", header: "Txns 24h", align: "right", sort: (pool) => pool.transactions24h ?? -Infinity, className: "tabular-nums", render: (pool) => valueOrDash(pool.transactions24h, formatNumber) },
    { key: "fdv", header: "FDV", align: "right", sort: (pool) => pool.fdvUsd ?? -Infinity, className: "tabular-nums", render: (pool) => valueOrDash(pool.fdvUsd, usdCompact) },
    { key: "mcap", header: "Market Cap", align: "right", sort: (pool) => pool.marketCapUsd ?? -Infinity, className: "tabular-nums", render: (pool) => valueOrDash(pool.marketCapUsd, usdCompact) },
    { key: "created", header: "Created", align: "right", sort: (pool) => pool.createdAt ?? "", className: "whitespace-nowrap text-muted", render: (pool) => pool.createdAt ? new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(pool.createdAt)) : "—" },
  ];
  if (compactEmpty && pools.length === 0) return <div className="defi-pool-empty"><EmptyState icon={<Droplets />} title={emptyTitle} description={emptyDescription} /></div>;
  return <DataTable columns={columns} rows={pools} rowKey={(pool) => pool.id} minWidth={1350} emptyTitle={emptyTitle} emptyDescription={emptyDescription} />;
}

function Pager({ page, pools, pathname, query }: { page: number; pools: OnchainPool[]; pathname: string; query: URLSearchParams }) {
  const previous = page > 1 ? updateHref(pathname, query, { page: String(page - 1) }) : undefined;
  const next = page < 10 && pools.length >= 20 ? updateHref(pathname, query, { page: String(page + 1) }) : undefined;
  return <div className="flex items-center justify-between border-t border-line px-5 py-3 text-[13px]"><span className="text-muted">Page {page} · {pools.length} pools returned by CoinGecko</span><div className="flex gap-2">{previous && <Link href={previous} className="rounded-lg border border-line px-3 py-1.5 text-ink hover:bg-soft">Previous</Link>}{next && <Link href={next} className="rounded-lg border border-line px-3 py-1.5 text-ink hover:bg-soft">Next</Link>}</div></div>;
}

export function PoolsExplorer({ networks, selectedId, selectedNetwork, pools, dexes, view, page, sort, dexId, queryText, invalidNetwork }: { networks: OnchainNetwork[]; selectedId: string; selectedNetwork?: OnchainNetwork; pools: OnchainPool[]; dexes: OnchainDex[]; view: PoolView; page: number; sort: PoolSort; dexId?: string; queryText: string; invalidNetwork: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [sortValue, setSortValue] = useState(sort);
  const [dexValue, setDexValue] = useState(dexId ?? "");
  const filtered = useMemo(() => pools.filter((pool) => !dexValue || pool.dexId === dexValue), [dexValue, pools]);
  const tabs: { id: PoolView; label: string }[] = [{ id: "top", label: "Top Pools" }, { id: "trending", label: "Trending Pools" }, { id: "new", label: "New Pools" }];
  const selectedView = selectedId === "all" ? (view === "new" ? "new" : "trending") : view;
  const visibleTabs = selectedId === "all" ? tabs.filter((tab) => tab.id !== "top") : tabs;
  return <div className="space-y-6">
    <DefiTabs active="pools" />
    <PageHeader title="DEX Pools" description="Explore decentralized liquidity pools, token pairs, trading activity, and onchain market performance across supported networks." />
    <NetworkSelector networks={networks} selectedId={selectedId} pathname={pathname} query={Object.fromEntries(searchParams.entries())} resetDex />
    <nav aria-label="Pool views" className="flex gap-1 rounded-xl border border-line bg-card p-1 shadow-card">{visibleTabs.map((tab) => <Link key={tab.id} href={updateHref(pathname, new URLSearchParams(searchParams.toString()), { view: tab.id, page: undefined })} aria-current={selectedView === tab.id ? "page" : undefined} className={`rounded-lg px-3 py-1.5 text-[13px] font-medium ${selectedView === tab.id ? "bg-primary text-inverse" : "text-muted hover:bg-soft hover:text-ink"}`}>{tab.label}</Link>)}</nav>
    {invalidNetwork ? <Card className="p-5"><p role="status" className="text-sm text-warning">This network ID is not in CoinGecko’s current networks response. Choose one of the available networks above.</p></Card> : <>
      <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2 text-sm text-muted"><span className="font-medium text-ink">{selectedId === "all" ? "All Networks" : selectedNetwork?.name}</span><span>·</span><span>{queryText ? "CoinGecko pool search results" : selectedView === "trending" ? "Provider-ranked trending pools" : selectedView === "new" ? "Recently created pools" : "Network top pools"}</span></div><div className="flex flex-wrap gap-2">{selectedId !== "all" && <select aria-label="Filter pools by DEX" value={dexValue} onChange={(event) => { const value = event.target.value; setDexValue(value); router.push(updateHref(pathname, new URLSearchParams(searchParams.toString()), { dex: value || undefined, page: undefined })); }} className="h-9 rounded-xl border border-line bg-card px-3 text-[13px] text-ink"><option value="">All DEXs</option>{dexes.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</select>}{selectedId !== "all" && selectedView === "top" && <select aria-label="Sort pools" value={sortValue} onChange={(event) => { const value = event.target.value as PoolSort; setSortValue(value); router.push(updateHref(pathname, new URLSearchParams(searchParams.toString()), { sort: value, page: undefined })); }} className="h-9 rounded-xl border border-line bg-card px-3 text-[13px] text-ink"><option value="h24_volume_usd_desc">24h volume</option><option value="h24_tx_count_desc">24h transactions</option></select>}</div></div>
      <div className="rounded-[var(--radius-surface)] border border-line/90 bg-card shadow-card"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4"><DebouncedPoolSearch key={queryText} initialValue={queryText} /><p className="text-xs text-muted">Up to 20 results per page; Demo access supports pages 1–10.</p></div><PoolTable pools={filtered} /><Pager page={page} pools={pools} pathname={pathname} query={new URLSearchParams(searchParams.toString())} /></div>
    </>}
    <p className="text-xs text-muted">Onchain data powered by <a href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer" className="text-primary hover:underline">CoinGecko / GeckoTerminal</a>. Pool reserve is per pool and is not network TVL.</p>
  </div>;
}

export function DefiOverviewLive({ global, networks, trendingPools, newPools, networksUnavailable = false, errorMessages }: { global: GlobalDefiData | null; networks: OnchainNetwork[]; trendingPools: OnchainPool[]; newPools: OnchainPool[]; networksUnavailable?: boolean; errorMessages?: string[] }) {
  const options = networkOptions(networks);
  const formatUsd = (value: number | null) => value === null ? "—" : usdCompact(value);
  return <div className="defi-overview-page space-y-6">
    <DefiTabs active="overview" />
    <PageHeader title="DeFi Overview" description="Global DeFi market indicators and real onchain pool activity across supported networks." actions={<Link href="/defi/pools" className="inline-flex h-9 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-inverse">Explore DEX pools <ArrowRight className="size-4" /></Link>} />
    {errorMessages?.map((message) => <p key={message} role="status" className="rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-ink">{message}</p>)}
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"><MetricCard label="DeFi Market Cap" value={formatUsd(global?.defiMarketCap ?? null)} icon={<Droplets />} hint="Market capitalization · not TVL" /><MetricCard label="Trading Volume 24h" value={formatUsd(global?.tradingVolume24h ?? null)} icon={<Activity />} /><MetricCard label="DeFi Dominance" value={global?.defiDominance == null ? "—" : `${global.defiDominance.toFixed(2)}%`} icon={<Flame />} /><MetricCard label="DeFi / ETH Ratio" value={global?.defiToEthRatio == null ? "—" : global.defiToEthRatio.toFixed(4)} icon={<Activity />} /><MetricCard label="Leading DeFi Asset" value={global?.topCoinName ?? "—"} icon={<Droplets />} hint={global?.topCoinDefiDominance == null ? undefined : `${global.topCoinDefiDominance.toFixed(2)}% of DeFi market cap`} /><MetricCard label="Supported Networks" value={networksUnavailable ? "—" : formatNumber(networks.length)} icon={<ArrowRight />} hint={networksUnavailable ? "Network list unavailable" : "From CoinGecko networks list"} /></div>
    <Card><CardHeader title="Supported Networks" subtitle={`${networks.length} networks returned by CoinGecko`} /><div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4">{options.map((network) => <Link key={network.id} href={`/defi/pools?network=${encodeURIComponent(network.id)}`} className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-line bg-card p-3 transition-[border-color,background-color] duration-200 hover:border-border-strong hover:bg-soft"><span className="flex min-w-0 items-center gap-3"><NetworkMark network={network} /><span className="min-w-0"><span className="block truncate text-sm font-semibold text-ink">{network.label}</span><span title={network.id} className="block truncate text-[11px] text-muted">ID: {network.id}</span></span></span><ArrowRight className="size-4 shrink-0 text-muted" /></Link>)}</div><details className="border-t border-line px-5 py-4"><summary className="cursor-pointer text-sm font-medium text-primary">View all {networks.length} networks returned by the API</summary><div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">{networks.map((network) => <Link key={network.id} href={`/defi/pools?network=${encodeURIComponent(network.id)}`} className="min-w-0 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-soft"><span className="block truncate font-medium text-ink">{network.name}</span><span title={network.id} className="block truncate font-mono text-[11px] text-muted">{network.id}</span></Link>)}</div></details></Card>
    <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-2"><Card className="min-w-0 overflow-hidden"><CardHeader title="Trending Pools" subtitle="CoinGecko cross-network trending order" icon={<Flame />} action={<Link href="/defi/pools" className="text-xs font-medium text-primary">View all</Link>} /><PoolTable pools={trendingPools.slice(0, 6)} compactEmpty emptyTitle="No trending pool data" emptyDescription="CoinGecko returned no trending pools for this overview." /></Card><Card className="min-w-0 overflow-hidden"><CardHeader title="New Pools" subtitle="Recently created according to provider timestamps" icon={<Droplets />} action={<Link href="/defi/pools?view=new" className="text-xs font-medium text-primary">View all</Link>} /><PoolTable pools={newPools.slice(0, 6)} compactEmpty emptyTitle="No new pool data" emptyDescription="CoinGecko returned no recently created pools for this overview." /></Card></div>
    <p className="text-xs text-muted">Onchain data powered by <a href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer" className="text-primary hover:underline">CoinGecko / GeckoTerminal</a>. DeFi market capitalization and trading volume are not TVL.</p>
  </div>;
}

type TokenRow = RecentlyUpdatedToken & { market?: OnchainTokenMarket };
function TokenTable({ rows }: { rows: TokenRow[] }) {
  const columns: Column<TokenRow>[] = [
    { key: "token", header: "Token", sticky: true, sort: (token) => token.name ?? "", render: (token) => <Link href={`/defi/tokens/${encodeURIComponent(`${token.networkId}__${token.address}`)}`} className="flex items-center gap-2.5 hover:text-primary"><CoinLogo symbol={(token.symbol ?? "?").toUpperCase()} color="var(--palette-series-purple)" image={token.imageUrl} size={32} /><span><span className="block font-semibold text-ink">{token.name ?? "Unknown token"}</span><span className="text-[11px] uppercase text-muted">{token.symbol ?? "—"}</span></span></Link> },
    { key: "network", header: "Network", sort: (token) => token.networkName ?? token.networkId, render: (token) => token.networkName ?? token.networkId },
    { key: "address", header: "Contract", render: (token) => <span title={token.address} className="font-mono text-xs text-muted">{shortAddress(token.address)}</span> },
    { key: "price", header: "Price USD", align: "right", render: (token) => valueOrDash(token.market?.priceUsd ?? null, formatPrice) },
    { key: "mcap", header: "Market Cap", align: "right", render: (token) => valueOrDash(token.market?.marketCapUsd ?? null, usdCompact) },
    { key: "fdv", header: "FDV", align: "right", render: (token) => valueOrDash(token.market?.fdvUsd ?? null, usdCompact) },
    { key: "score", header: "GT Score", align: "right", render: (token) => token.score ?? "—" },
    { key: "updated", header: "Metadata Updated", align: "right", render: (token) => token.updatedAt ? new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(token.updatedAt)) : "—" },
  ];
  return <DataTable columns={columns} rows={rows} rowKey={(token) => `${token.networkId}:${token.address}`} minWidth={1150} emptyTitle="No recently updated tokens" emptyDescription="CoinGecko returned no token metadata for this network." />;
}

export function TokensExplorer({ networks, selectedId, tokens, marketData, directToken, poolSearchResults, marketDataUnavailable = false, addressLookupUnavailable = false, invalidNetwork, page, queryText }: { networks: OnchainNetwork[]; selectedId: string; tokens: RecentlyUpdatedToken[]; marketData: OnchainTokenMarket[]; directToken: OnchainTokenMarket | null; poolSearchResults: OnchainPool[]; marketDataUnavailable?: boolean; addressLookupUnavailable?: boolean; invalidNetwork: boolean; page: number; queryText: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(queryText);
  const markets = useMemo(() => new Map(marketData.map((token) => [token.address.toLowerCase(), token])), [marketData]);
  const rows = useMemo(() => tokens.filter((token) => `${token.name ?? ""} ${token.symbol ?? ""} ${token.address}`.toLowerCase().includes(query.trim().toLowerCase())).map((token) => ({ ...token, market: markets.get(token.address.toLowerCase()) })), [markets, query, tokens]);
  const visible: TokenRow[] = directToken ? [{
    id: directToken.id,
    address: directToken.address,
    networkId: selectedId,
    networkName: networks.find((network) => network.id === selectedId)?.name ?? null,
    name: directToken.name,
    symbol: directToken.symbol,
    imageUrl: directToken.imageUrl,
    decimals: null,
    coinId: null,
    score: null,
    updatedAt: null,
    market: directToken,
  }] : rows;
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      if (query.trim() === queryText) return;
      const next = updateHref(pathname, new URLSearchParams(searchParams.toString()), { q: query.trim() || undefined, page: undefined });
      router.replace(next);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [pathname, query, queryText, router, searchParams]);
  const pageHref = (pageNumber: number) => updateHref(pathname, new URLSearchParams(searchParams.toString()), { page: String(pageNumber) });
  return <div className="space-y-6"><DefiTabs active="tokens" /><PageHeader title="Recently Updated Onchain Tokens" description="Token metadata recently updated by CoinGecko / GeckoTerminal. This is not a complete list of tokens across networks." /><NetworkSelector networks={networks} selectedId={selectedId} pathname={pathname} query={Object.fromEntries(searchParams.entries())} /><Card><div className="flex flex-wrap items-center justify-between gap-3 p-4"><SearchInput value={query} onChange={setQuery} placeholder="Filter token name, symbol, or contract address" className="w-full sm:w-[360px]" /><span className="text-xs text-muted">{selectedId === "all" ? "Cross-network recent metadata" : `Network ID: ${selectedId}`} · Page {page}</span></div></Card>{invalidNetwork ? <Card className="p-5"><p role="status" className="text-sm text-warning">This network ID is unavailable in CoinGecko’s current networks response.</p></Card> : <>{addressLookupUnavailable && <p role="status" className="rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-ink">CoinGecko could not complete this address search. Please retry.</p>}{marketDataUnavailable && <p role="status" className="rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-ink">Token metadata is available, but CoinGecko did not return market data for this network right now.</p>}<Card className="overflow-hidden"><TokenTable rows={visible} /><div className="flex items-center justify-between border-t border-line px-5 py-3 text-sm"><span className="text-muted">{directToken ? "Token data matched by network and contract address." : `Showing ${visible.length} of ${tokens.length} records returned by CoinGecko`}</span><div className="flex gap-3">{page > 1 && <Link href={pageHref(page - 1)} className="text-primary">Previous</Link>}{page < 10 && tokens.length >= 100 && <Link href={pageHref(page + 1)} className="text-primary">Next</Link>}</div></div></Card>{poolSearchResults.length > 0 && <Card className="overflow-hidden"><CardHeader title="Matching Pools" subtitle="The API search endpoint returns pools, not a complete token list." /><PoolTable pools={poolSearchResults} /></Card>}{selectedId !== "all" && <p className="text-xs text-muted">Bulk market fields are requested for at most the first 30 recently updated token addresses on this selected network.</p>}{selectedId === "all" && <p className="text-xs text-muted">This is a cross-network recently updated metadata feed. Market fields are loaded when you select one network, in batches of up to 30 addresses.</p>}</>}<p className="text-xs text-muted">Onchain data powered by <a href="https://www.coingecko.com/en/api" target="_blank" rel="noreferrer" className="text-primary hover:underline">CoinGecko / GeckoTerminal</a>. GeckoTerminal Score is not a safety guarantee.</p></div>;
}

export function GlobalDefiMissing() { return <Card className="p-5"><div className="flex items-start gap-3 text-sm text-muted"><TriangleAlert className="mt-0.5 size-4 text-warning" /><p>CoinGecko did not return a DeFi overview payload. Retry after the upstream service is available.</p></div></Card>; }
