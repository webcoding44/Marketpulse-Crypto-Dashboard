"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowUpRight, BarChart3, ChevronLeft, ChevronRight, CircleHelp, Coins, Layers3, RefreshCw, Search, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Input, Select } from "@/components/ui/field";
import { DataTable, type Column } from "@/components/shared/data-table";
import { AssetCell, ChangeCell, PriceCell, TypeBadge } from "@/components/shared/market-cells";
import { SparklinePlaceholder } from "@/components/charts/sparkline-placeholder";
import type { RwaAssetType, RwaListItem, RwaMarketItem, RwaMarketsResult, RwaSortOrder } from "@/lib/coingecko/rwa-types";
import { formatPrice, usdCompact } from "@/lib/utils";

type RouteAssetType = RwaAssetType | undefined;
type ExplorerState = { page: number; perPage: number; order: RwaSortOrder; search: string };
const DEFAULTS: ExplorerState = { page: 1, perPage: 50, order: "market_cap_desc", search: "" };
const SORTS: { value: RwaSortOrder; label: string }[] = [
  { value: "market_cap_desc", label: "Market cap: high to low" }, { value: "market_cap_asc", label: "Market cap: low to high" },
  { value: "volume_desc", label: "Volume: high to low" }, { value: "volume_asc", label: "Volume: low to high" },
  { value: "id_asc", label: "ID: A to Z" }, { value: "id_desc", label: "ID: Z to A" },
];
const CATEGORY: Record<RwaAssetType, { title: string; description: string }> = {
  stock: { title: "Tokenized Stocks", description: "Aggregated on-chain market data for tokenized equities." },
  commodity: { title: "Tokenized Commodities", description: "Aggregated on-chain market data for tokenized commodities." },
  etf: { title: "Tokenized ETFs", description: "Aggregated on-chain market data for tokenized ETFs and funds." },
};
const subscribeMounted = () => () => {};
const getMountedSnapshot = () => true;
const getServerMountedSnapshot = () => false;
const DISCLAIMER_KEY = "marketpulse-rwa-disclaimer-dismissed";
const subscribeDisclaimer = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener("marketpulse-rwa-disclaimer", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("marketpulse-rwa-disclaimer", callback);
  };
};
const getDisclaimerSnapshot = () => window.localStorage.getItem(DISCLAIMER_KEY) !== "true";
const getDisclaimerServerSnapshot = () => true;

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
  if (value == null || !Number.isFinite(value) || (!price && value === 0)) return <span className="text-muted" title="No data available">N/A</span>;
  return <>{price ? formatPrice(value) : usdCompact(value)}</>;
}

function Sparkline({ item }: { item: RwaMarketItem }) {
  const points = item.tokenized_market_data?.sparkline_in_7d?.price;
  if (!points || points.length < 2) return <span className="text-muted" title="No data available">—</span>;
  const change = item.tokenized_market_data?.price_change_percentage_7d_in_currency;
  return <SparklinePlaceholder data={points} positive={change == null ? true : change >= 0} width={72} height={24} />;
}

function LoadingView({ title }: { title: string }) {
  return <div className="rwa-page space-y-5" aria-label="Loading RWA market data" role="status">
    <div className="space-y-2"><Skeleton className="h-8 w-64" /><Skeleton className="h-4 w-96 max-w-full" /></div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[1, 2, 3, 4].map((x) => <Card key={x} className="space-y-3 p-5"><Skeleton className="h-4 w-28" /><Skeleton className="h-7 w-36" /><Skeleton className="h-3 w-20" /></Card>)}</div>
    <Card className="overflow-hidden"><div className="flex gap-3 border-b border-line p-4"><Skeleton className="h-9 w-52" /><Skeleton className="h-9 w-36" /></div><div className="space-y-3 p-4"><div className="flex gap-3"><Skeleton className="h-10 w-64" /><Skeleton className="h-10 w-48" /></div>{Array.from({ length: 10 }, (_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div></Card>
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
  const disclaimerVisible = useSyncExternalStore(subscribeDisclaimer, getDisclaimerSnapshot, getDisclaimerServerSnapshot);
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
    const onPopState = () => { const next = readUrlState(); setState(next); setSearchInput(next.search); };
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
          if (!ids.length) { if (alive) { setData([]); setLoading(false); } return; }
        }
        const params = new URLSearchParams({ page: String(state.page), per_page: String(state.perPage), order: state.order, sparkline: "true", price_change_percentage: "24h,7d" });
        if (activeType) params.set("asset_type", activeType);
        if (ids) params.set("ids", ids.join(","));
        const response = await fetch(`/api/rwa/markets?${params}`, { signal: controller.signal });
        const result = await response.json() as RwaMarketsResult & { error?: string };
        if (!response.ok) throw new Error(result.error ?? "Unable to load RWA market data.");
        if (alive) {
          const marketRows = result.data.filter((row) => row.tokenized_market_data != null);
          setData(marketRows);
          const updates = marketRows.map((row) => row.tokenized_market_data?.last_updated).filter((v): v is string => Boolean(v)).sort().reverse();
          setUpdatedAt(updates[0] ?? null);
        }
      } catch (cause) {
        if (controller.signal.aborted) return;
        if (alive) setError(cause instanceof Error ? cause.message : "Unable to load RWA market data.");
      } finally { if (alive) setLoading(false); }
    };
    void load();
    return () => { alive = false; controller.abort(); };
  }, [activeType, hydrated, isSearch, refreshKey, state.order, state.page, state.perPage, state.search]);

  const columns = useMemo<Column<RwaMarketItem>[]>(() => [
    { key: "rank", header: "#", sticky: true, className: "w-10 text-muted tabular-nums", render: (_row, index) => (state.page - 1) * state.perPage + index + 1 },
    { key: "asset", header: "Asset", sticky: true, stickyLeft: 72, className: "min-w-[230px]", render: (item) => <AssetCell name={item.name} symbol={item.symbol} image={item.image} href={`/rwa/${item.id}`} /> },
    { key: "type", header: "Type", hideBelowXL: true, className: "whitespace-nowrap", render: (item) => <TypeBadge type={item.asset_type} /> },
    { key: "price", header: "Price", align: "right", className: "whitespace-nowrap font-semibold tabular-nums text-ink", render: (item) => <PriceCell value={item.tokenized_market_data?.current_price} /> },
    { key: "change", header: "24h", align: "right", className: "whitespace-nowrap tabular-nums", render: (item) => <ChangeCell value={item.tokenized_market_data?.price_change_percentage_24h_in_currency ?? item.tokenized_market_data?.price_change_percentage_24h} /> },
    { key: "change7", header: "7d", align: "right", hideOnMobile: true, hideBelowXL: true, className: "whitespace-nowrap tabular-nums", render: (item) => <ChangeCell value={item.tokenized_market_data?.price_change_percentage_7d_in_currency} /> },
    { key: "volume", header: "Volume", align: "right", hideOnMobile: true, hideBelowXL: true, className: "whitespace-nowrap tabular-nums", render: (item) => <Money value={item.tokenized_market_data?.total_volume} /> },
    { key: "marketcap", header: "Market cap", align: "right", className: "whitespace-nowrap tabular-nums text-ink", render: (item) => <Money value={item.tokenized_market_data?.market_cap} /> },
    { key: "spark", header: "7d trend", align: "right", hideOnMobile: true, hideBelowXL: true, render: (item) => <Sparkline item={item} /> },
  ], [state.page, state.perPage]);

  const marketCaps = data.map((row) => row.tokenized_market_data?.market_cap).filter((value): value is number => value != null && value > 0);
  const volumes = data.map((row) => row.tokenized_market_data?.total_volume).filter((value): value is number => value != null && value > 0);
  const loadedMarketCap = marketCaps.length ? marketCaps.reduce((sum, value) => sum + value, 0) : null;
  const loadedVolume = volumes.length ? volumes.reduce((sum, value) => sum + value, 0) : null;
  const positiveMovers = data.filter((row) => (row.tokenized_market_data?.price_change_percentage_24h_in_currency ?? row.tokenized_market_data?.price_change_percentage_24h ?? 0) > 0).length;
  const retry = useCallback(() => setRefreshKey((current) => current + 1), []);

  if (loading && data.length === 0 && !error) return <LoadingView title={title} />;

  const tabs = [["all", "All Assets", "/rwa"], ["stock", "Tokenized Stocks", "/rwa/stocks"], ["commodity", "Tokenized Commodities", "/rwa/commodities"], ["etf", "Tokenized ETFs", "/rwa/etfs"]] as const;
  return <div className="rwa-page space-y-5">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-[28px] font-semibold leading-tight tracking-[-.035em] text-ink">{title}</h1><p className="mt-1.5 text-sm text-muted">{description}</p></div>
      <div className="flex items-center gap-3 text-xs text-muted"><span className="inline-flex items-center gap-2"><i aria-hidden="true" className="size-2 rounded-full bg-success" />Updated {updatedAt ? new Date(updatedAt).toLocaleString() : "—"}</span><Button aria-label="Refresh market data" title="Refresh market data" size="sm" disabled={loading} onClick={retry} icon={<RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />}>Refresh</Button></div>
    </header>
    {disclaimerVisible && <div className="flex items-center gap-2.5 rounded-xl border border-warning/15 bg-warning/5 px-3.5 py-2.5 text-[12px] text-muted"><CircleHelp aria-hidden="true" className="size-4 shrink-0 text-warning" /><p className="min-w-0 flex-1">Prices, market caps, and volume represent CoinGecko’s aggregated tokenized on-chain markets in USD; they may differ from traditional spot-market values.</p><button type="button" aria-label="Dismiss disclaimer" onClick={() => { window.localStorage.setItem(DISCLAIMER_KEY, "true"); window.dispatchEvent(new Event("marketpulse-rwa-disclaimer")); }} className="rounded-md p-1 text-muted hover:bg-soft hover:text-ink"><X className="size-4" /></button></div>}
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[
        { label: "Assets on this page", value: String(data.length), hint: "Loaded results", Icon: Coins, accent: "text-primary bg-primary-soft" },
        { label: "Tokenized market cap", value: loadedMarketCap == null ? "N/A" : usdCompact(loadedMarketCap), hint: "Current API page only", Icon: Layers3, accent: "text-violet-300 bg-violet-400/10" },
        { label: "Tokenized volume", value: loadedVolume == null ? "N/A" : usdCompact(loadedVolume), hint: "Current API page only", Icon: BarChart3, accent: "text-sky-300 bg-sky-400/10" },
        { label: "Positive 24h movers", value: `${positiveMovers} / ${data.length}`, hint: "Current API page only", Icon: ArrowUpRight, accent: "text-success bg-success/10" },
      ].map(({ label, value, hint, Icon, accent }) => <Card key={label} className="rwa-stat-card p-4 transition-transform duration-150 hover:-translate-y-0.5"><div className="flex items-start justify-between"><p className="text-[12px] font-medium text-muted">{label}</p><span className={`flex size-8 items-center justify-center rounded-lg ${accent}`}><Icon aria-hidden="true" className="size-4" /></span></div><p className="mt-3 text-[22px] font-semibold tracking-tight text-ink tabular-nums">{value}</p><p className="mt-1 text-[11px] text-muted">{hint}</p>{label === "Positive 24h movers" && <div className="mt-3 h-1 overflow-hidden rounded-full bg-soft"><div className="h-full rounded-full bg-success" style={{ width: `${data.length ? (positiveMovers / data.length) * 100 : 0}%` }} /></div>}</Card>)}
    </div>
    <Card className="overflow-hidden">
      <nav aria-label="Real world asset views" role="tablist" className="no-scrollbar overflow-x-auto border-b border-line px-4 pt-3"><div className="flex w-max gap-1">
        {tabs.map(([type, label, href]) => <Link role="tab" key={type} href={href} aria-selected={(activeType ?? "all") === type} className={`whitespace-nowrap rounded-t-lg border-b-2 px-3 py-2.5 text-[13px] font-medium transition-colors ${(activeType ?? "all") === type ? "border-primary text-ink" : "border-transparent text-muted hover:text-ink"}`}>{label}</Link>)}
      </div></nav>
      <div className="flex flex-col gap-3 border-b border-line p-4 xl:flex-row xl:items-center">
        <label className="relative min-w-0 flex-1"><span className="sr-only">Search assets by name, symbol, or ID</span><Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" /><Input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search by asset, symbol, or RWA ID" className="bg-app pl-9 pr-9" />{searchInput && <button type="button" aria-label="Clear search" onClick={() => setSearchInput("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"><X className="size-4" /></button>}</label>
        <label className="flex items-center gap-2 text-xs text-muted">Sort<Select aria-label="Sort assets" value={state.order} onChange={(event) => setState((s) => ({ ...s, order: event.target.value as RwaSortOrder, page: 1 }))} className="max-w-full bg-app">{SORTS.map((sort) => <option key={sort.value} value={sort.value}>{sort.label}</option>)}</Select></label>
        <label className="flex items-center gap-2 text-xs text-muted">Rows<Select aria-label="Rows per page" value={state.perPage} onChange={(event) => setState((s) => ({ ...s, perPage: Number(event.target.value), page: 1 }))} className="bg-app">{[20, 50, 100, 250].map((size) => <option key={size} value={size}>{size}</option>)}</Select></label>
        <span className="whitespace-nowrap text-[12px] text-muted">{loading ? "Updating…" : `${data.length} loaded`}</span>
      </div>
      {loading && data.length > 0 && <div className="px-5 py-2 text-xs text-muted">Refreshing market data…</div>}
      {error ? <div className="m-4 rounded-xl border border-danger/20 bg-danger/5"><EmptyState icon={<AlertTriangle className="text-danger" />} title="RWA market data is unavailable" description={error} action={<Button variant="primary" icon={<RefreshCw className="size-4" />} onClick={retry}>Retry</Button>} /></div> : data.length ? <DataTable columns={columns} rows={data} rowKey={(row) => row.id} minWidth={880} dense emptyTitle="No tokenized markets found" emptyDescription="Metadata can include assets without available market data." /> : <EmptyState icon={<Search />} title={hasSearched ? "No tokenized market data found" : "No assets on this page"} description={hasSearched ? "No tokenized assets with market data match your search. Clear the search or try another name, symbol, or ID." : "Try another page or clear your filters."} action={isSearch ? <Button onClick={() => setSearchInput("")}>Clear search</Button> : undefined} />}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3"><span className="text-xs text-muted">Page {state.page} · CoinGecko does not provide an authoritative total count.</span><div className="flex gap-2"><Button variant="ghost" size="sm" disabled={state.page <= 1 || loading} onClick={() => setState((s) => ({ ...s, page: Math.max(1, s.page - 1) }))} icon={<ChevronLeft className="size-4" />}>Previous</Button><Button variant="ghost" size="sm" disabled={loading || data.length < state.perPage} onClick={() => setState((s) => ({ ...s, page: s.page + 1 }))} iconRight={<ChevronRight className="size-4" />}>Next</Button></div></div>
    </Card>
    <footer className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted"><p>Market data provided by <a href="https://www.coingecko.com/" target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">CoinGecko</a>. Values reflect tokenized-market data; last available update {updatedAt ? new Date(updatedAt).toLocaleString() : "is unavailable"}.</p><p>© 2026 MarketPulse · For informational purposes only.</p></footer>
  </div>;
}
