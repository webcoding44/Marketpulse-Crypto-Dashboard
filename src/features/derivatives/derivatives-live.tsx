"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowLeft, ArrowUpRight, BarChart3, ExternalLink, Globe, Layers, RefreshCw, TriangleAlert } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { MetricCard } from "@/components/shared/metric-card";
import { DataTable, type Column } from "@/components/shared/data-table";
import { ExchangeImage } from "@/features/exchanges/exchange-image";
import type { CoinTrackingOption, DerivativeContractType, DerivativeTicker, DerivativesExchange, DerivativesExchangeDetails, DerivativesExchangeIdName, DerivativesExchangeOrder, DerivativesIncludeTickers, DerivativesTrackingOptions, DerivativesExchangeTicker } from "@/lib/coingecko/derivatives-types";
import { usdCompact, formatNumber } from "@/lib/utils";

const MUTED = "text-muted";
const field = "h-10 rounded-xl border border-line bg-card px-3 text-sm text-ink";

function numeric(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}
function compact(value: number | string | null | undefined, suffix = "") {
  const parsed = numeric(value);
  return parsed === null ? "—" : new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 3 }).format(parsed) + suffix;
}
function usd(value: number | string | null | undefined) { const parsed = numeric(value); return parsed === null ? "—" : usdCompact(parsed); }
function btc(value: number | string | null | undefined) { return compact(value, " BTC"); }
function price(value: number | string | null | undefined) {
  const parsed = numeric(value);
  if (parsed === null) return "—";
  const fractionDigits = parsed !== 0 && Math.abs(parsed) < 0.01 ? 10 : 4;
  return new Intl.NumberFormat("en-US", { minimumFractionDigits: 0, maximumFractionDigits: fractionDigits }).format(parsed);
}
function raw(value: number | null | undefined) {
  return value == null || !Number.isFinite(value) ? "—" : new Intl.NumberFormat("en-US", { maximumFractionDigits: 8 }).format(value);
}
function timeSeconds(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return "—";
  const date = new Date(value * 1000);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-US", { timeZone: "UTC" });
}
function safeUrl(value?: string | null) {
  if (!value) return undefined;
  try { const url = new URL(value); return url.protocol === "https:" ? url.toString() : undefined; } catch { return undefined; }
}
function total(rows: DerivativesExchange[], fieldName: "open_interest_btc" | "trade_volume_24h_btc" | "number_of_perpetual_pairs" | "number_of_futures_pairs") {
  return rows.reduce((sum, row) => sum + (numeric(row[fieldName]) ?? 0), 0);
}
function validContracts(rows: DerivativeTicker[]) {
  const seen = new Set<string>();
  return rows.filter((row) => {
    const key = [row.exchange_id, row.symbol, row.contract_type, row.expired_at ?? ""].join(":");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function DerivativesErrorView({ message, retryHref }: { message: string; retryHref: string }) {
  return <Card className="p-5"><EmptyState icon={<TriangleAlert />} title="Derivatives data is unavailable" description={message} action={<Link href={retryHref} className="inline-flex h-9 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-inverse"><RefreshCw className="size-4" />Retry</Link>} /></Card>;
}

function DerivativesTabs({ active }: { active: "overview" | "contracts" | "exchanges" }) {
  const tabs = [["overview", "Overview", "/markets/derivatives"], ["contracts", "Futures & Perpetuals", "/derivatives/futures"], ["exchanges", "Derivatives Exchanges", "/derivatives/exchanges"]] as const;
  return <nav aria-label="Derivatives views" className="market-view-tabs no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"><div className="mp-market-tabs flex w-max items-center gap-1 border-b border-line">{tabs.map(([id, label, href]) => <Link key={id} href={href} aria-current={active === id ? "page" : undefined} className={`mp-market-tab inline-flex min-h-11 items-center whitespace-nowrap border-b-2 border-transparent px-3 text-[13px] font-medium transition-colors duration-200 ${active === id ? "text-primary" : "text-muted hover:text-ink"}`}>{label}</Link>)}</div></nav>;
}

function exchangeName(id: string, names: Map<string, string>) { return names.get(id) ?? id.replaceAll("_", " "); }
function underlyingName(row: DerivativeTicker, coins: CoinTrackingOption[], rwas: DerivativesTrackingOptions["rwas"]) {
  if (row.coin_id) return coins.find((coin) => coin.id === row.coin_id)?.name ?? row.coin_id;
  if (row.rwa_id) return (rwas.find((rwa) => rwa.id === row.rwa_id)?.name ?? row.rwa_id) + " (RWA)";
  return row.index_id || "Unknown";
}

function ContractsTable({ rows, options, showExpiry = true }: { rows: DerivativeTicker[]; options: DerivativesTrackingOptions; showExpiry?: boolean }) {
  const names = new Map(options.exchanges.map((item) => [item.id, item.name]));
  const columns: Column<DerivativeTicker>[] = [
    { key: "exchange", header: "Exchange", sticky: true, sort: (row) => exchangeName(row.exchange_id, names), render: (row) => <Link href={`/derivatives/exchanges/${encodeURIComponent(row.exchange_id)}`} className="font-medium text-primary hover:underline">{exchangeName(row.exchange_id, names)}</Link> },
    { key: "symbol", header: "Contract", sort: (row) => row.symbol, render: (row) => <span title={row.symbol} className="block max-w-52 truncate font-semibold text-ink">{row.symbol}</span> },
    { key: "underlying", header: "Underlying", sort: (row) => underlyingName(row, options.coins, options.rwas), render: (row) => <span title={underlyingName(row, options.coins, options.rwas)} className="block max-w-48 truncate text-ink">{underlyingName(row, options.coins, options.rwas)}</span> },
    { key: "type", header: "Type", sort: (row) => row.contract_type, render: (row) => <StatusBadge tone={row.contract_type === "perpetual" ? "primary" : "neutral"}>{row.contract_type}</StatusBadge> },
    { key: "price", header: "Price", align: "right", sort: (row) => numeric(row.price) ?? -1, className: "tabular-nums", render: (row) => price(row.price) },
    { key: "change", header: "24h Change", align: "right", sort: (row) => row.price_percentage_change_24h ?? -Infinity, className: "tabular-nums", render: (row) => row.price_percentage_change_24h == null ? "—" : <span className={row.price_percentage_change_24h >= 0 ? "text-success" : "text-danger"}>{row.price_percentage_change_24h >= 0 ? "+" : ""}{row.price_percentage_change_24h.toFixed(2)}%</span> },
    { key: "index", header: "Index", align: "right", sort: (row) => row.index ?? -1, className: "tabular-nums", render: (row) => price(row.index) },
    { key: "basis", header: "Basis (API value)", align: "right", sort: (row) => row.basis ?? -Infinity, className: "tabular-nums", render: (row) => raw(row.basis) },
    { key: "spread", header: "Spread (API value)", align: "right", sort: (row) => row.spread ?? -Infinity, className: "tabular-nums", render: (row) => raw(row.spread) },
    { key: "funding", header: "Funding Rate (API value)", align: "right", sort: (row) => row.funding_rate ?? -Infinity, className: "tabular-nums", render: (row) => raw(row.funding_rate) },
    { key: "oi", header: "Open Interest (USD)", align: "right", sort: (row) => row.open_interest ?? -1, className: "font-medium tabular-nums text-ink", render: (row) => usd(row.open_interest) },
    { key: "volume", header: "24h Volume (USD)", align: "right", sort: (row) => row.volume_24h ?? -1, className: "tabular-nums", render: (row) => usd(row.volume_24h) },
    { key: "last", header: "Last Traded", sort: (row) => row.last_traded_at ?? 0, className: MUTED, render: (row) => timeSeconds(row.last_traded_at) },
  ];
  if (showExpiry) columns.push({ key: "expiry", header: "Expiry", sort: (row) => row.expired_at ?? Number.MAX_SAFE_INTEGER, className: MUTED, render: (row) => row.expired_at == null ? "No expiry" : timeSeconds(row.expired_at) });
  return rows.length ? <DataTable columns={columns} rows={rows} rowKey={(row) => [row.exchange_id, row.symbol, row.contract_type, row.expired_at ?? ""].join(":")} minWidth={1900} dense /> : <EmptyState title="No matching contracts" description="No recently traded contracts matched these filters." />;
}

function ContractSummary({ rows, label = "loaded contracts" }: { rows: DerivativeTicker[]; label?: string }) {
  const unique = validContracts(rows);
  const oi = unique.reduce((sum, row) => sum + (numeric(row.open_interest) ?? 0), 0);
  const volume = unique.reduce((sum, row) => sum + (numeric(row.volume_24h) ?? 0), 0);
  const funding = unique.map((row) => row.funding_rate).filter((value): value is number => value != null && Number.isFinite(value));
  const avgFunding = funding.length ? funding.reduce((sum, value) => sum + value, 0) / funding.length : null;
  return <div className="grid grid-cols-2 gap-4 xl:grid-cols-4"><MetricCard label="Contracts Loaded" value={formatNumber(unique.length)} icon={<Layers />} hint={label} /><MetricCard label="Open Interest (USD)" value={usd(oi)} icon={<Activity />} hint="Loaded results total" /><MetricCard label="24h Volume (USD)" value={usd(volume)} icon={<BarChart3 />} hint="Loaded results total" /><MetricCard label="Average Funding Rate" value={avgFunding == null ? "—" : raw(avgFunding)} icon={<Activity />} hint="Mean API value; not scaled" /></div>;
}

function contractHref(base: string, values: { page?: number; per_page?: number; contract_type?: string; exchange_id?: string; underlying?: string; order?: string; q?: string; country?: string }) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (value !== undefined && value !== "") query.set(key, String(value));
  return base + (query.size ? "?" + query.toString() : "");
}

function DataFreshness({ fetchedAt }: { fetchedAt: string }) {
  const timestamp = new Date(fetchedAt);
  if (Number.isNaN(timestamp.getTime())) return null;
  return <p className="text-xs text-muted">Data fetched {timestamp.toLocaleString("en-US", { timeZone: "UTC", dateStyle: "medium", timeStyle: "short" })} UTC · CoinGecko responses may be served from endpoint-specific cache. Contract last-traded times are shown separately.</p>;
}

export function DerivativesOverview({ exchanges, contracts, options, fetchedAt }: { exchanges: DerivativesExchange[]; contracts: DerivativeTicker[]; options: DerivativesTrackingOptions; fetchedAt: string }) {
  const uniqueContracts = validContracts(contracts);
  const perpetual = uniqueContracts.filter((row) => row.contract_type === "perpetual").length;
  const futures = uniqueContracts.filter((row) => row.contract_type === "futures").length;
  const contractTotal = perpetual + futures || 1;
  const top = exchanges.slice(0, 6);
  const columns: Column<DerivativesExchange>[] = [
    { key: "rank", header: "#", className: "text-muted tabular-nums", render: (_row, index) => index + 1 },
    { key: "exchange", header: "Exchange", sticky: true, sort: (row) => row.name, render: (row) => <Link href={`/derivatives/exchanges/${encodeURIComponent(row.id)}`} className="flex items-center gap-3"><ExchangeImage src={row.image} name={row.name} /><span className="font-semibold text-ink">{row.name}</span></Link> },
    { key: "oi", header: "Open Interest (BTC)", align: "right", sort: (row) => numeric(row.open_interest_btc) ?? -1, render: (row) => btc(row.open_interest_btc) },
    { key: "volume", header: "24h Volume (BTC)", align: "right", sort: (row) => numeric(row.trade_volume_24h_btc) ?? -1, render: (row) => btc(row.trade_volume_24h_btc) },
    { key: "perpetual", header: "Perpetual Pairs", align: "right", sort: (row) => row.number_of_perpetual_pairs ?? -1, render: (row) => row.number_of_perpetual_pairs == null ? "—" : formatNumber(row.number_of_perpetual_pairs) },
    { key: "futures", header: "Futures Pairs", align: "right", sort: (row) => row.number_of_futures_pairs ?? -1, render: (row) => row.number_of_futures_pairs == null ? "—" : formatNumber(row.number_of_futures_pairs) },
    { key: "country", header: "Country", sort: (row) => row.country ?? "", className: MUTED, render: (row) => row.country || "—" },
    { key: "details", header: "", align: "right", render: (row) => <Link href={`/derivatives/exchanges/${encodeURIComponent(row.id)}`} aria-label={`View ${row.name}`} className="inline-flex size-8 items-center justify-center rounded-lg border border-line text-muted hover:bg-soft"><ArrowUpRight className="size-4" /></Link> },
  ];
  const summary = [
    ["Perpetual", perpetual, "var(--primary)"], ["Futures", futures, "var(--accent-violet)"],
  ] as const;
  return <div className="derivatives-page space-y-6"><DerivativesTabs active="overview" /><PageHeader title="Derivatives Overview" description="Current derivatives exchange summaries and recently traded contracts. Figures below describe the loaded results and tracked asset universe." /><DataFreshness fetchedAt={fetchedAt} />
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-5"><MetricCard label="Loaded Exchanges" value={formatNumber(exchanges.length)} icon={<Globe />} hint="Current exchange page" /><MetricCard label="Open Interest (BTC)" value={btc(total(exchanges, "open_interest_btc"))} icon={<Activity />} hint="Loaded exchange results" /><MetricCard label="24h Volume (BTC)" value={btc(total(exchanges, "trade_volume_24h_btc"))} icon={<BarChart3 />} hint="Loaded exchange results" /><MetricCard label="Perpetual Pairs" value={formatNumber(total(exchanges, "number_of_perpetual_pairs"))} icon={<Layers />} hint="Loaded exchange results" /><MetricCard label="Futures Pairs" value={formatNumber(total(exchanges, "number_of_futures_pairs"))} icon={<Layers />} hint="Loaded exchange results" /></div>
    <Card className="overflow-hidden"><CardHeader title="Leading derivatives exchanges" subtitle="CoinGecko ranking by open interest; exchange figures are denominated in BTC." action={<Link href="/derivatives/exchanges" className="text-sm font-medium text-primary">View all<ArrowUpRight className="ml-1 inline size-4" /></Link>} /><DerivativesExchangeTable rows={top} /></Card>
    <div className="grid min-w-0 gap-6 xl:grid-cols-3"><Card className="min-w-0 overflow-hidden xl:col-span-2"><CardHeader title="Featured contracts" subtitle="Recently traded contracts in the tracked coin, RWA, and exchange set." action={<Link href="/derivatives/futures" className="text-sm font-medium text-primary">Explore contracts<ArrowUpRight className="ml-1 inline size-4" /></Link>} /><ContractsTable rows={uniqueContracts.slice(0, 8)} options={options} showExpiry={false} /></Card><Card className="min-w-0"><CardHeader title="Loaded contract mix" subtitle="Share of the contracts returned for this page." /><div className="space-y-5 p-5">{summary.map(([name, count, color]) => <div key={name}><div className="mb-2 flex justify-between text-sm"><span className="text-ink">{name}</span><span className="tabular-nums text-muted">{count}</span></div><div className="h-2 overflow-hidden rounded-full bg-soft"><div className="h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${(count / contractTotal) * 100}%`, backgroundColor: color }} /></div></div>)}{uniqueContracts.length === 0 && <p className="text-sm text-muted">No recent contracts are available for the tracked dataset.</p>}<p className="text-xs text-muted">Tracking up to {options.coins.length} top market cap coins, {options.rwas.length} listed RWAs, and {options.trackedExchangeIds.length} leading derivatives exchanges.</p></div></Card></div>
  </div>;
}

export function DerivativesExchangeTable({ rows }: { rows: DerivativesExchange[] }) {
  const columns: Column<DerivativesExchange>[] = [
    { key: "rank", header: "#", className: "w-12 text-muted tabular-nums", render: (_row, index) => index + 1 },
    { key: "name", header: "Exchange", sticky: true, stickyLeft: 48, sort: (row) => row.name, render: (row) => <Link href={`/derivatives/exchanges/${encodeURIComponent(row.id)}`} className="flex min-w-48 items-center gap-3"><ExchangeImage src={row.image} name={row.name} /><span className="min-w-0 flex-1"><span title={row.name} className="block truncate font-semibold text-ink">{row.name}</span><span title={row.id} className="block truncate text-xs text-muted">{row.id}</span></span></Link> },
    { key: "oi", header: "Open Interest (BTC)", align: "right", sort: (row) => numeric(row.open_interest_btc) ?? -1, className: "tabular-nums", render: (row) => btc(row.open_interest_btc) },
    { key: "volume", header: "24h Volume (BTC)", align: "right", sort: (row) => numeric(row.trade_volume_24h_btc) ?? -1, className: "tabular-nums", render: (row) => btc(row.trade_volume_24h_btc) },
    { key: "perpetual", header: "Perpetual Pairs", align: "right", sort: (row) => row.number_of_perpetual_pairs ?? -1, render: (row) => row.number_of_perpetual_pairs == null ? "—" : formatNumber(row.number_of_perpetual_pairs) },
    { key: "futures", header: "Futures Pairs", align: "right", sort: (row) => row.number_of_futures_pairs ?? -1, render: (row) => row.number_of_futures_pairs == null ? "—" : formatNumber(row.number_of_futures_pairs) },
    { key: "country", header: "Country", sort: (row) => row.country ?? "", className: "max-w-44 truncate text-muted", render: (row) => <span title={row.country ?? undefined} className="block truncate">{row.country || "—"}</span> },
    { key: "year", header: "Established", align: "right", sort: (row) => row.year_established ?? 0, className: MUTED, render: (row) => row.year_established ?? "—" },
    { key: "details", header: "Details", align: "right", render: (row) => <Link href={`/derivatives/exchanges/${encodeURIComponent(row.id)}`} className="text-primary hover:underline">View</Link> },
  ];
  return rows.length ? <DataTable columns={columns} rows={rows} rowKey={(row) => row.id} minWidth={1180} dense /> : <EmptyState title="No exchanges match these filters" description="Try another exchange name or country." />;
}

export function DerivativesExchangesExplorer({ rows, exchangeIds, page, perPage, order, query: initialQuery, country: initialCountry, fetchedAt }: { rows: DerivativesExchange[]; exchangeIds: DerivativesExchangeIdName[]; page: number; perPage: number; order: DerivativesExchangeOrder; query: string; country: string; fetchedAt: string }) {
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [search, setSearch] = useState(initialQuery);
  const [country, setCountry] = useState(initialCountry || "all");
  useEffect(() => { const timer = window.setTimeout(() => setSearch(searchInput.trim().toLowerCase()), 250); return () => window.clearTimeout(timer); }, [searchInput]);
  const idNames = new Map(exchangeIds.map((item) => [item.id, item.name]));
  const countries = [...new Set(rows.map((row) => row.country).filter((item): item is string => Boolean(item)))].sort();
  const visible = rows.filter((row) => (!search || (row.name + " " + row.id + " " + (idNames.get(row.id) ?? "")).toLowerCase().includes(search)) && (country === "all" || row.country === country));
  const params = (nextPage: number) => contractHref("/derivatives/exchanges", { page: nextPage, per_page: perPage, order, q: searchInput, country: country === "all" ? "" : country });
  return <div className="space-y-6"><DerivativesTabs active="exchanges" /><PageHeader title="Derivatives Exchanges" description="Exchange rankings from CoinGecko. Values are BTC denominated and summaries describe this loaded page." /><DataFreshness fetchedAt={fetchedAt} />
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-5"><MetricCard label="Loaded Exchanges" value={formatNumber(rows.length)} icon={<Globe />} hint={`Page ${page} results`} /><MetricCard label="Open Interest (BTC)" value={btc(total(rows, "open_interest_btc"))} icon={<Activity />} hint="Loaded results total" /><MetricCard label="24h Volume (BTC)" value={btc(total(rows, "trade_volume_24h_btc"))} icon={<BarChart3 />} hint="Loaded results total" /><MetricCard label="Perpetual Pairs" value={formatNumber(total(rows, "number_of_perpetual_pairs"))} icon={<Layers />} hint="Loaded results total" /><MetricCard label="Futures Pairs" value={formatNumber(total(rows, "number_of_futures_pairs"))} icon={<Layers />} hint="Loaded results total" /></div>
    <Card className="overflow-hidden"><form action="/derivatives/exchanges" method="get" className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-end"><input type="hidden" name="page" value="1" /><input type="hidden" name="per_page" value={perPage} /><label className="flex min-w-48 flex-1 flex-col gap-1.5 text-xs text-muted">Search exchange<input name="q" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Name or exchange ID" className={field} /></label><label className="flex flex-col gap-1.5 text-xs text-muted">Country<select name="country" value={country} onChange={(event) => setCountry(event.target.value)} className={field}><option value="all">All countries on page</option>{countries.map((item) => <option key={item}>{item}</option>)}</select></label><label className="flex flex-col gap-1.5 text-xs text-muted">Rank by<select name="order" defaultValue={order} className={field}>{[["open_interest_btc_desc", "Open Interest: High to Low"], ["open_interest_btc_asc", "Open Interest: Low to High"], ["trade_volume_24h_btc_desc", "Volume: High to Low"], ["trade_volume_24h_btc_asc", "Volume: Low to High"], ["name_asc", "Name: A to Z"], ["name_desc", "Name: Z to A"]].map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><button className="h-10 rounded-xl bg-primary px-4 text-sm font-medium text-inverse">Apply</button></form>
      <DerivativesExchangeTable rows={visible} />
      <div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-muted"><span>{visible.length} shown · loaded API page {page} · no total page count assumed</span><div className="flex gap-2"><Link aria-disabled={page <= 1} className={`rounded-xl border border-line px-3 py-2 ${page <= 1 ? "pointer-events-none opacity-50" : "hover:bg-soft"}`} href={params(Math.max(1, page - 1))}>Previous</Link><Link aria-disabled={rows.length < perPage} className={`rounded-xl border border-line px-3 py-2 ${rows.length < perPage ? "pointer-events-none opacity-50" : "hover:bg-soft"}`} href={params(page + 1)}>Next</Link></div></div>
    </Card><p className="text-xs text-muted">Exchange ID search uses CoinGecko’s cached ID map. The ID map contains names and identifiers only; ranking values come from the derivatives exchange data endpoint.</p></div>;
}

export function FuturesExplorer({ rows: inputRows, options, page, perPage, contractType, exchangeId, underlying, order, query, fetchedAt }: { rows: DerivativeTicker[]; options: DerivativesTrackingOptions; page: number; perPage: number; contractType?: DerivativeContractType; exchangeId: string; underlying: string; order: "open_interest_desc" | "open_interest_asc" | "volume_desc" | "volume_asc"; query: string; fetchedAt: string }) {
  const rows = validContracts(inputRows);
  const [searchInput, setSearchInput] = useState(query);
  const [search, setSearch] = useState(query.trim().toLowerCase());
  useEffect(() => { const timer = window.setTimeout(() => setSearch(searchInput.trim().toLowerCase()), 250); return () => window.clearTimeout(timer); }, [searchInput]);
  const names = useMemo(() => new Map(options.exchanges.map((item) => [item.id, item.name])), [options.exchanges]);
  const filtered = useMemo(() => rows.filter((row) => !search || [row.market, row.symbol, row.index_id, row.coin_id ?? "", row.rwa_id ?? "", row.exchange_id, names.get(row.exchange_id) ?? ""].join(" ").toLowerCase().includes(search)), [rows, search, names]);
  const values = { page: 1, per_page: perPage, contract_type: contractType, exchange_id: exchangeId, underlying, order, q: searchInput };
  const tabHref = (type?: DerivativeContractType) => contractHref("/derivatives/futures", { ...values, contract_type: type });
  const paginationHref = (nextPage: number) => contractHref("/derivatives/futures", { ...values, page: nextPage });
  const underlyings = [...options.coins.map((item) => ({ value: `coin:${item.id}`, label: `${item.name} (${item.symbol.toUpperCase()})` })), ...options.rwas.map((item) => ({ value: `rwa:${item.id}`, label: `${item.name} (RWA)` }))];
  const selected = underlying.startsWith("coin:") ? options.coins.find((item) => item.id === underlying.slice(5)) : underlying.startsWith("rwa:") ? options.rwas.find((item) => item.id === underlying.slice(4)) : null;
  const currentResultsLabel = selected ? `Filtered to ${selected.name}; other asset class is explicitly cleared.` : `Tracked set: ${options.coins.length} top coins, ${options.rwas.length} RWAs, and ${options.trackedExchangeIds.length} leading exchanges.`;
  return <div className="space-y-6"><DerivativesTabs active="contracts" /><PageHeader title="Futures & Perpetuals" description="Explore cryptocurrency derivatives markets, contracts, funding rates, open interest and trading volume." /><DataFreshness fetchedAt={fetchedAt} />
    <p className="-mt-3 text-xs text-muted">{currentResultsLabel} Only recently traded contracts are included. Results are filtered, not global market coverage.</p>
    <nav className="flex w-fit gap-1 rounded-xl border border-line bg-card p-1" aria-label="Contract type">{[[undefined, "All Contracts"], ["perpetual", "Perpetual"], ["futures", "Futures"]].map(([value, label]) => <Link key={value ?? "all"} aria-current={contractType === value ? "page" : undefined} href={tabHref(value as DerivativeContractType | undefined)} className={`rounded-lg px-3 py-2 text-sm font-medium ${contractType === value ? "bg-primary text-inverse" : "text-muted hover:bg-soft"}`}>{label}</Link>)}</nav>
    <ContractSummary rows={rows} label="loaded page; tracked subset" />
    <Card className="overflow-hidden"><form action="/derivatives/futures" method="get" className="flex flex-col gap-3 border-b border-line p-4 xl:flex-row xl:items-end"><input type="hidden" name="page" value="1" /><input type="hidden" name="per_page" value={perPage} />{contractType && <input type="hidden" name="contract_type" value={contractType} />}<label className="flex min-w-48 flex-1 flex-col gap-1.5 text-xs text-muted">Search loaded page<input name="q" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Symbol, exchange or asset" className={field} /></label><label className="flex flex-col gap-1.5 text-xs text-muted">Exchange<select name="exchange_id" defaultValue={exchangeId} className={field}><option value="">All tracked exchanges</option>{options.exchanges.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label className="flex flex-col gap-1.5 text-xs text-muted">Underlying asset<select name="underlying" defaultValue={underlying} className={`${field} max-w-64`}><option value="">All tracked coins and RWAs</option>{underlyings.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label><label className="flex flex-col gap-1.5 text-xs text-muted">Order by<select name="order" defaultValue={order} className={field}><option value="open_interest_desc">Open Interest: High to Low</option><option value="open_interest_asc">Open Interest: Low to High</option><option value="volume_desc">Volume: High to Low</option><option value="volume_asc">Volume: Low to High</option></select></label><label className="flex flex-col gap-1.5 text-xs text-muted">Rows<select name="per_page" defaultValue={String(perPage)} className={field}><option value="25">25</option><option value="50">50</option><option value="100">100</option><option value="250">250</option></select></label><button className="h-10 rounded-xl bg-primary px-4 text-sm font-medium text-inverse">Apply</button></form>
      <ContractsTable rows={filtered} options={options} /><div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-muted"><span>{filtered.length} shown · API page {page} · loaded-results totals above</span><div className="flex gap-2"><Link aria-disabled={page <= 1} href={paginationHref(Math.max(1, page - 1))} className={`rounded-xl border border-line px-3 py-2 ${page <= 1 ? "pointer-events-none opacity-50" : "hover:bg-soft"}`}>Previous</Link><Link aria-disabled={rows.length < perPage} href={paginationHref(page + 1)} className={`rounded-xl border border-line px-3 py-2 ${rows.length < perPage ? "pointer-events-none opacity-50" : "hover:bg-soft"}`}>Next</Link></div></div>
    </Card>
  </div>;
}

export function DerivativesExchangeProfile({ exchange: e, exchangeId, exchangeNames, includeTickers, fetchedAt }: { exchange: DerivativesExchangeDetails; exchangeId: string; exchangeNames: DerivativesExchangeIdName[]; includeTickers: DerivativesIncludeTickers; fetchedAt: string }) {
  const url = safeUrl(e.url);
  const tickerRows = e.tickers ?? [];
  const names = new Map(exchangeNames.map((item) => [item.id, item.name]));
  const columns: Column<DerivativesExchangeTicker>[] = [
    { key: "symbol", header: "Contract", sticky: true, sort: (row) => row.symbol, render: (row) => { const trade = safeUrl(row.trade_url); return trade ? <a href={trade} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">{row.symbol}<ExternalLink className="ml-1 inline size-3" /></a> : <span className="font-semibold text-ink">{row.symbol}</span>; } },
    { key: "underlying", header: "Underlying", sort: (row) => row.coin_id ?? row.rwa_id ?? row.base ?? "", render: (row) => row.coin_id ?? row.base ?? (row.rwa_id ? `${row.rwa_id} (RWA)` : "—") },
    { key: "type", header: "Type", sort: (row) => row.contract_type ?? "", render: (row) => row.contract_type ?? "—" },
    { key: "last", header: "Last", align: "right", sort: (row) => numeric(row.last) ?? -1, className: "tabular-nums", render: (row) => price(row.last) },
    { key: "change", header: "24h Change", align: "right", sort: (row) => row.h24_percentage_change ?? -Infinity, render: (row) => row.h24_percentage_change == null ? "—" : `${row.h24_percentage_change.toFixed(2)}%` },
    { key: "funding", header: "Funding Rate (API value)", align: "right", sort: (row) => row.funding_rate ?? -Infinity, className: "tabular-nums", render: (row) => raw(row.funding_rate) },
    { key: "oi", header: "Open Interest (USD)", align: "right", sort: (row) => numeric(row.open_interest_usd) ?? -1, render: (row) => usd(row.open_interest_usd) },
    { key: "vol", header: "24h Volume (USD)", align: "right", sort: (row) => numeric(row.h24_volume) ?? -1, render: (row) => usd(row.h24_volume) },
    { key: "lastTraded", header: "Last Traded", sort: (row) => row.last_traded ?? 0, className: MUTED, render: (row) => timeSeconds(row.last_traded) },
    { key: "expiry", header: "Expiry", sort: (row) => row.expired_at ?? Number.MAX_SAFE_INTEGER, className: MUTED, render: (row) => row.expired_at == null ? "No expiry" : timeSeconds(row.expired_at) },
  ];
  const otherTickerView: DerivativesIncludeTickers = includeTickers === "all" ? "unexpired" : "all";
  return <div className="space-y-6"><DerivativesTabs active="exchanges" /><PageHeader leading={<ExchangeImage src={e.image} name={e.name} size={56} />} title={e.name} badge={<StatusBadge tone="primary">Derivatives exchange</StatusBadge>} description={[e.country, e.year_established ? `Established ${e.year_established}` : null].filter(Boolean).join(" · ") || "Exchange profile from CoinGecko"} actions={<span className="flex flex-wrap gap-2"><Link href={`/derivatives/exchanges/${encodeURIComponent(exchangeId)}?include_tickers=${otherTickerView}`} className="inline-flex h-9 items-center gap-2 rounded-xl border border-line bg-card px-3 text-sm text-ink hover:bg-soft">{includeTickers === "all" ? "Hide expired" : "Include expired contracts"}</Link><Link href="/derivatives/exchanges" className="inline-flex h-9 items-center gap-2 rounded-xl border border-line bg-card px-3 text-sm text-ink hover:bg-soft"><ArrowLeft className="size-4" />All exchanges</Link></span>} /><DataFreshness fetchedAt={fetchedAt} />
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4"><MetricCard label="Open Interest (BTC)" value={btc(e.open_interest_btc)} icon={<Activity />} hint="CoinGecko exchange data" /><MetricCard label="24h Volume (BTC)" value={btc(e.trade_volume_24h_btc)} icon={<BarChart3 />} hint="CoinGecko exchange data" /><MetricCard label="Perpetual Pairs" value={e.number_of_perpetual_pairs == null ? "—" : formatNumber(e.number_of_perpetual_pairs)} icon={<Layers />} /><MetricCard label="Futures Pairs" value={e.number_of_futures_pairs == null ? "—" : formatNumber(e.number_of_futures_pairs)} icon={<Layers />} /></div>
    <div className="grid gap-6 xl:grid-cols-3"><Card className="xl:col-span-2"><CardHeader title={`About ${e.name}`} subtitle="Exchange description supplied by CoinGecko" />{e.description?.trim() ? <p className="whitespace-pre-line p-5 text-sm leading-6 text-muted">{e.description}</p> : <p className="p-5 text-sm text-muted">Description unavailable.</p>}</Card><Card><CardHeader title="Exchange details" /><dl className="space-y-3 p-5 text-sm"><div className="flex justify-between gap-4"><dt className="text-muted">Country</dt><dd className="text-right text-ink">{e.country || "—"}</dd></div><div className="flex justify-between gap-4"><dt className="text-muted">Year established</dt><dd className="text-right text-ink">{e.year_established ?? "—"}</dd></div><div className="flex justify-between gap-4"><dt className="text-muted">Perpetual pairs</dt><dd className="text-right text-ink">{e.number_of_perpetual_pairs ?? "—"}</dd></div><div className="flex justify-between gap-4"><dt className="text-muted">Futures pairs</dt><dd className="text-right text-ink">{e.number_of_futures_pairs ?? "—"}</dd></div>{url && <div className="border-t border-line pt-3"><a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-primary hover:underline">Official website<ExternalLink className="size-4" /></a></div>}</dl></Card></div>
    <Card className="overflow-hidden"><CardHeader title={includeTickers === "all" ? "All contracts, including expired" : "Available contracts"} subtitle={`${tickerRows.length} ${includeTickers === "all" ? "tickers" : "unexpired tickers"} supplied for ${e.name}.`} />{tickerRows.length ? <div className="overflow-x-auto"><DataTable columns={columns} rows={tickerRows} rowKey={(row) => row.symbol + ":" + (row.coin_id ?? row.rwa_id ?? "") + ":" + (row.expired_at ?? "")} minWidth={1450} dense /></div> : <EmptyState title="No unexpired contracts returned" description="CoinGecko did not return available tickers for this exchange." />}</Card><p className="text-xs text-muted">Exchange: {names.get(exchangeId) ?? exchangeId}. Exchange totals are in BTC; contract open interest and volume are in USD.</p></div>;
}
