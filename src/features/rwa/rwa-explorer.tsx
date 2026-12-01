"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ExternalLink, RefreshCw, Search, X } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { MetricCard } from "@/components/shared/metric-card";
import { PriceChangeIndicator } from "@/components/shared/price-change-indicator";
import { DataTable, type Column } from "@/components/shared/data-table";
import { SparklinePlaceholder } from "@/components/charts/sparkline-placeholder";
import type { RwaAssetType, RwaListItem, RwaMarketItem, RwaMarketsResult, RwaSortOrder } from "@/lib/coingecko/rwa-types";
import { formatPrice, usdCompact } from "@/lib/utils";

type RouteAssetType = RwaAssetType | undefined;
type ExplorerState = { page: number; perPage: number; order: RwaSortOrder; search: string };
const DEFAULTS: ExplorerState = { page: 1, perPage: 50, order: "market_cap_desc", search: "" };
const SORTS: { value: RwaSortOrder; label: string }[] = [
  { value: "market_cap_desc", label: "Market cap: high to low" },
  { value: "market_cap_asc", label: "Market cap: low to high" },
  { value: "volume_desc", label: "Volume: high to low" },
  { value: "volume_asc", label: "Volume: low to high" },
  { value: "id_asc", label: "ID: A to Z" },
  { value: "id_desc", label: "ID: Z to A" },
];
const CATEGORY: Record<RwaAssetType, { title: string; description: string }> = {
  stock: { title: "Tokenized Stocks", description: "Aggregated on-chain market data for tokenized equities." },
  commodity: { title: "Tokenized Commodities", description: "Aggregated on-chain market data for tokenized commodities." },
  etf: { title: "Tokenized ETFs", description: "Aggregated on-chain market data for tokenized ETFs and funds." },
};
const subscribeMounted = () => () => {};
const getMountedSnapshot = () => true;
const getServerMountedSnapshot = () => false;

function typeForPath(path: string): RouteAssetType {
  if (path.endsWith("/stocks")) return "stock";
  if (path.endsWith("/commodities")) return "commodity";
  if (path.endsWith("/etfs")) return "etf";
  return undefined;
}

function useRouteType() {
  const [type, setType] = useState<RouteAssetType>(undefined);
  useEffect(() => {
    const update = () => setType(typeForPath(window.location.pathname));
    update();
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, []);
  return type;
}

function readUrlState(): ExplorerState {
  const params = new URLSearchParams(window.location.search);
  const p = Number(params.get("page"));
  const n = Number(params.get("per_page"));
  const order = params.get("order") as RwaSortOrder | null;
  return {
    page: Number.isInteger(p) && p > 0 ? p : 1,
    perPage: Number.isInteger(n) && n >= 1 && n <= 250 ? n : 50,
    order: SORTS.some((s) => s.value === order) ? order! : DEFAULTS.order,
    search: params.get("q")?.slice(0, 100) ?? "",
  };
}

function Money({ value, price = false }: { value?: number | null; price?: boolean }) {
  if (value === null || value === undefined || !Number.isFinite(value)) return <span className="text-muted">—</span>;
  return <>{price ? formatPrice(value) : usdCompact(value)}</>;
}

function Sparkline({ item }: { item: RwaMarketItem }) {
  const points = item.tokenized_market_data?.sparkline_in_7d?.price;
  if (!points || points.length < 2) return <span className="text-muted">—</span>;
  const change = item.tokenized_market_data?.price_change_percentage_7d_in_currency;
  return <SparklinePlaceholder data={points} positive={change == null ? true : change >= 0} width={84} height={30} />;
}

function LoadingView({ title }: { title: string }) {
  return <div className="space-y-6" aria-label="Loading RWA market data" role="status">
    <div className="space-y-2"><Skeleton className="h-7 w-64" /><Skeleton className="h-4 w-96 max-w-full" /></div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[1, 2, 3, 4].map((x) => <Card key={x} className="space-y-3 p-5"><Skeleton className="h-4 w-28" /><Skeleton className="h-7 w-36" /><Skeleton className="h-3 w-20" /></Card>)}</div>
    <Card className="space-y-3 p-5"><div className="flex gap-3"><Skeleton className="h-10 w-64" /><Skeleton className="h-10 w-56" /></div>{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-12 w-full" />)}</Card>
    <span className="sr-only">Loading {title}</span>
  </div>;
}

export function RwaExplorer({ assetType: routeType }: { assetType?: RwaAssetType }) {
  const router = useRouter();
  const [state, setState] = useState<ExplorerState>(() => typeof window === "undefined" ? DEFAULTS : readUrlState());
  const [searchInput, setSearchInput] = useState(() => typeof window === "undefined" ? "" : readUrlState().search);
  const hydrated = useSyncExternalStore(subscribeMounted, getMountedSnapshot, getServerMountedSnapshot);
  const [data, setData] = useState<RwaMarketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const activeType = useRouteType() ?? routeType;
  const title = activeType ? CATEGORY[activeType].title : "Real World Assets";
  const description = activeType ? CATEGORY[activeType].description : "Explore tokenized stocks, commodities, and ETFs using aggregated on-chain market data.";
  const isSearch = state.search.trim().length > 0;

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setState((current) => current.search === searchInput.trim() ? current : { ...current, search: searchInput.trim(), page: 1 });
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    const onPopState = () => {
      const next = readUrlState();
      setState(next);
      setSearchInput(next.search);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const params = new URLSearchParams();
    if (state.page > 1) params.set("page", String(state.page));
    if (state.perPage !== 50) params.set("per_page", String(state.perPage));
    if (state.order !== DEFAULTS.order) params.set("order", state.order);
    if (state.search) params.set("q", state.search);
    const query = params.toString();
    const next = `${window.location.pathname}${query ? `?${query}` : ""}`;
    if (next !== `${window.location.pathname}${window.location.search}`) router.replace(next, { scroll: false });
  }, [hydrated, router, state]);

  useEffect(() => {
    if (!hydrated) return;
    const controller = new AbortController();
    let alive = true;
    const load = async () => {
      setLoading(true);
      setError("");
      setHasSearched(false);
      try {
        let ids: string[] | undefined;
        if (isSearch) {
          const metadataResponse = await fetch(`/api/rwa/list${activeType ? `?asset_type=${activeType}` : ""}`, { signal: controller.signal });
          const metadataJson = await metadataResponse.json();
          if (!metadataResponse.ok) throw new Error(metadataJson.error ?? "Unable to search RWA metadata.");
          const metadata = metadataJson.data as RwaListItem[];
          const needle = state.search.toLowerCase();
          ids = metadata.filter((item) => (!activeType || item.asset_type === activeType) && `${item.id} ${item.name} ${item.symbol}`.toLowerCase().includes(needle)).slice(0, 250).map((item) => item.id);
          setHasSearched(true);
          if (!ids.length) {
            if (alive) { setData([]); setLoading(false); }
            return;
          }
        }
        const params = new URLSearchParams({ page: String(state.page), per_page: String(state.perPage), order: state.order, sparkline: "true", price_change_percentage: "24h,7d" });
        if (activeType) params.set("asset_type", activeType);
        if (ids) params.set("ids", ids.join(","));
        const response = await fetch(`/api/rwa/markets?${params}`, { signal: controller.signal });
        const result = await response.json() as RwaMarketsResult & { error?: string };
        if (!response.ok) throw new Error(result.error ?? "Unable to load RWA market data.");
        if (alive) {
          const marketRows = result.data.filter((row) => row.tokenized_market_data !== null && row.tokenized_market_data !== undefined);
          setData(marketRows);
          const updates = marketRows.map((row) => row.tokenized_market_data?.last_updated).filter((v): v is string => Boolean(v)).sort().reverse();
          setUpdatedAt(updates[0] ?? null);
        }
      } catch (cause) {
        if (controller.signal.aborted) return;
        if (alive) setError(cause instanceof Error ? cause.message : "Unable to load RWA market data.");
      } finally {
        if (alive) setLoading(false);
      }
    };
    void load();
    return () => { alive = false; controller.abort(); };
  }, [activeType, hydrated, isSearch, refreshKey, state.order, state.page, state.perPage, state.search]);

  const columns = useMemo<Column<RwaMarketItem>[]>(() => [
    { key: "rank", header: "#", className: "text-muted tabular-nums", render: (_row, index) => (state.page - 1) * state.perPage + index + 1 },
    { key: "asset", header: "Asset", sticky: true, render: (item) => <Link href={`/rwa/${item.id}`} className="flex min-w-52 items-center gap-3">
      {item.image ? <Image src={item.image} alt="" width={36} height={36} unoptimized className="size-9 rounded-xl bg-soft object-cover" /> : <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-xs font-bold uppercase text-primary">{item.symbol.slice(0, 3)}</span>}
      <span className="min-w-0"><span className="block max-w-56 truncate font-semibold text-ink">{item.name}</span><span className="text-xs uppercase text-muted">{item.symbol} · {item.id}</span></span>
    </Link> },
    { key: "type", header: "Type", render: (item) => <span className="rounded-md bg-soft px-2 py-1 text-xs capitalize text-muted">{item.asset_type}</span> },
    { key: "price", header: "Tokenized Market Price", align: "right", className: "font-semibold tabular-nums text-ink", render: (item) => <Money price value={item.tokenized_market_data?.current_price} /> },
    { key: "change", header: "24h", align: "right", render: (item) => { const value = item.tokenized_market_data?.price_change_percentage_24h_in_currency ?? item.tokenized_market_data?.price_change_percentage_24h; return value == null ? <span className="text-muted">—</span> : <PriceChangeIndicator value={value} />; } },
    { key: "change7", header: "7d", align: "right", render: (item) => { const value = item.tokenized_market_data?.price_change_percentage_7d_in_currency; return value == null ? <span className="text-muted">—</span> : <PriceChangeIndicator value={value} />; } },
    { key: "volume", header: "Tokenized Volume", align: "right", className: "tabular-nums", render: (item) => <Money value={item.tokenized_market_data?.total_volume} /> },
    { key: "marketcap", header: "Aggregated Tokenized Market Cap", align: "right", className: "tabular-nums text-ink", render: (item) => <Money value={item.tokenized_market_data?.market_cap} /> },
    { key: "spark", header: "7d", align: "right", render: (item) => <Sparkline item={item} /> },
    { key: "details", header: "", align: "right", render: (item) => <Link aria-label={`View ${item.name} details`} title="View details" href={`/rwa/${item.id}`} className="inline-flex size-8 items-center justify-center rounded-lg text-muted hover:bg-soft hover:text-primary"><ExternalLink className="size-4" /></Link> },
  ], [state.page, state.perPage]);

  const validMarketCaps = data.map((row) => row.tokenized_market_data?.market_cap).filter((value): value is number => value != null && Number.isFinite(value));
  const validVolumes = data.map((row) => row.tokenized_market_data?.total_volume).filter((value): value is number => value != null && Number.isFinite(value));
  const loadedMarketCap = validMarketCaps.reduce((sum, value) => sum + value, 0);
  const loadedVolume = validVolumes.reduce((sum, value) => sum + value, 0);
  const positiveMovers = data.filter((row) => (row.tokenized_market_data?.price_change_percentage_24h_in_currency ?? row.tokenized_market_data?.price_change_percentage_24h ?? 0) > 0).length;

  const retry = useCallback(() => setRefreshKey((current) => current + 1), []);

  if (loading && data.length === 0) return <LoadingView title={title} />;

  return <div className="space-y-6">
    <nav aria-label="Real world asset views" className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"><div className="flex w-max items-center gap-1 rounded-xl border border-line bg-card p-1 shadow-card">
      {[["all", "All Assets", "/rwa"], ["stock", "Tokenized Stocks", "/rwa/stocks"], ["commodity", "Tokenized Commodities", "/rwa/commodities"], ["etf", "Tokenized ETFs", "/rwa/etfs"]].map(([type, label, href]) => <Link key={type} href={href} aria-current={(activeType ?? "all") === type ? "page" : undefined} className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors ${(activeType ?? "all") === type ? "bg-primary text-white" : "text-muted hover:bg-soft hover:text-ink"}`}>{label}</Link>)}
    </div></nav>
    <PageHeader title={title} description={description} />
    <div className="flex gap-3 rounded-2xl border border-warning/30 bg-warning-soft p-4 text-[13px] text-ink"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" /><p>Prices, market caps, and volume represent CoinGecko’s aggregated tokenized on-chain markets in USD. They are not necessarily the traditional underlying asset’s spot-market values.</p></div>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Assets on this page" value={data.length} icon={<span>◈</span>} hint="Loaded results" />
      <MetricCard label="Loaded tokenized market cap" value={usdCompact(loadedMarketCap)} icon={<span>◉</span>} hint="Current API page only" />
      <MetricCard label="Loaded tokenized volume" value={usdCompact(loadedVolume)} icon={<span>↗</span>} hint="Current API page only" />
      <MetricCard label="Positive 24h movers" value={`${positiveMovers} / ${data.length}`} icon={<span>↑</span>} hint="Current API page only" />
    </div>
    {error ? <Card className="p-6"><EmptyState icon={<AlertTriangle />} title="RWA market data is unavailable" description={error} action={<Button variant="primary" icon={<RefreshCw className="size-4" />} onClick={retry}>Retry</Button>} /></Card> : <Card className="overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center">
        <label className="relative min-w-0 flex-1 sm:max-w-md"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" /><input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search by asset, symbol, or RWA ID" className="h-10 w-full rounded-xl border border-line bg-card pl-9 pr-9 text-sm text-ink placeholder:text-muted focus:border-primary focus:outline-none" />{searchInput && <button type="button" aria-label="Clear search" onClick={() => setSearchInput("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"><X className="size-4" /></button>}</label>
        <label className="flex items-center gap-2 text-xs text-muted">Sort<select value={state.order} onChange={(event) => setState((s) => ({ ...s, order: event.target.value as RwaSortOrder, page: 1 }))} className="h-10 rounded-xl border border-line bg-card px-3 text-sm text-ink">{SORTS.map((sort) => <option key={sort.value} value={sort.value}>{sort.label}</option>)}</select></label>
        <label className="flex items-center gap-2 text-xs text-muted">Rows<select value={state.perPage} onChange={(event) => setState((s) => ({ ...s, perPage: Number(event.target.value), page: 1 }))} className="h-10 rounded-xl border border-line bg-card px-3 text-sm text-ink">{[20, 50, 100, 250].map((size) => <option key={size} value={size}>{size}</option>)}</select></label>
        <span className="text-[13px] text-muted">{loading ? "Updating…" : `${data.length} loaded`}{updatedAt ? ` · Updated ${new Date(updatedAt).toLocaleString()}` : ""}</span>
      </div>
      {loading && data.length > 0 && <div className="px-5 py-2 text-xs text-muted">Refreshing market data…</div>}
      {data.length ? <DataTable columns={columns} rows={data} rowKey={(row) => row.id} minWidth={1280} emptyTitle="No tokenized markets found" emptyDescription="Metadata can include assets without available market data." /> : <EmptyState icon={<Search />} title={hasSearched ? "No tokenized market data found" : "No assets on this page"} description={hasSearched ? "No tokenized assets with market data match your search. Clear the search or try another name, symbol, or ID." : "Try another page or clear your filters."} action={isSearch ? <Button onClick={() => setSearchInput("")}>Clear search</Button> : undefined} />}
      <div className="flex items-center justify-between border-t border-line px-4 py-3"><span className="text-xs text-muted">Page {state.page}. CoinGecko does not provide an authoritative total count.</span><div className="flex gap-2"><Button size="sm" disabled={state.page <= 1 || loading} onClick={() => setState((s) => ({ ...s, page: Math.max(1, s.page - 1) }))} icon={<ChevronLeft className="size-4" />}>Previous</Button><Button size="sm" disabled={loading || data.length < state.perPage} onClick={() => setState((s) => ({ ...s, page: s.page + 1 }))} iconRight={<ChevronRight className="size-4" />}>Next</Button></div></div>
    </Card>}
    <p className="text-xs text-muted">Market data provided by <a href="https://www.coingecko.com/" target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">CoinGecko</a>. Values reflect tokenized-market data; last available update {updatedAt ? new Date(updatedAt).toLocaleString() : "is unavailable"}.</p>
  </div>;
}
