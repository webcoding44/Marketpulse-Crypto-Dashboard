"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, BadgeCheck, ChevronLeft, ChevronRight, ExternalLink, Globe, RefreshCw, ShieldAlert, ShieldCheck, TriangleAlert } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MetricCard } from "@/components/shared/metric-card";
import { TrustScore } from "@/components/shared/trust-score";
import { DataTable, type Column } from "@/components/shared/data-table";
import { LightweightChart } from "@/components/charts/lightweight-chart";
import { ChartContainer } from "@/components/charts/chart-container";
import { useChartControls } from "@/components/charts/chart-controls";
import { StatusBadge } from "@/components/ui/status-badge";
import { ExchangeImage } from "@/features/exchanges/exchange-image";
import type { ExchangeDetails, ExchangeListItem, ExchangeTicker, ExchangeTickerOrder, ExchangeTickersResponse, ExchangeVolumeChartPoint } from "@/lib/coingecko/exchange-types";
import { formatNumber, usdCompact } from "@/lib/utils";

function btc(value?: number | null) {
  if (value == null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 3 }).format(value) + " BTC";
}
function money(value?: number | null) { return value == null || !Number.isFinite(value) ? "—" : usdCompact(value); }
function numericPrice(value?: number | null) { return value == null || !Number.isFinite(value) ? "—" : "$" + new Intl.NumberFormat("en-US", { maximumFractionDigits: value < 0.01 ? 8 : 4 }).format(value); }
function safeUrl(value?: string | null) {
  if (!value) return undefined;
  try { const url = new URL(value); return url.protocol === "https:" ? url.toString() : undefined; } catch { return undefined; }
}
function dateText(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
}
function Attribution() {
  return <p className="text-xs text-muted">Exchange market data provided by <a href="https://www.coingecko.com/" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">CoinGecko</a>. Trust scores and rankings are CoinGecko assessments.</p>;
}

export function ExchangeErrorView({ message, retryHref }: { message: string; retryHref: string }) {
  return <Card className="p-6"><EmptyState icon={<TriangleAlert />} title="Exchange data is unavailable" description={message} action={<Link href={retryHref} className="inline-flex h-9 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-inverse"><RefreshCw className="size-4" />Retry</Link>} /></Card>;
}

export function ExchangeListExplorer({ rows, page, perPage }: { rows: ExchangeListItem[]; page: number; perPage: number }) {
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("all");
  const [minimumTrust, setMinimumTrust] = useState("");
  const [minimumVolume, setMinimumVolume] = useState("");
  const countries = [...new Set(rows.map((row) => row.country).filter((value): value is string => Boolean(value)))].sort();
  const visibleRows = useMemo(() => rows.filter((row) => {
    const q = query.trim().toLowerCase();
    if (q && !(row.name + " " + row.id + " " + (row.country ?? "")).toLowerCase().includes(q)) return false;
    if (country !== "all" && row.country !== country) return false;
    if (minimumTrust && (row.trust_score == null || row.trust_score < Number(minimumTrust))) return false;
    if (minimumVolume && (row.trade_volume_24h_btc == null || row.trade_volume_24h_btc < Number(minimumVolume))) return false;
    return true;
  }), [rows, query, country, minimumTrust, minimumVolume]);
  const trustScores = rows.map((row) => row.trust_score).filter((value): value is number => value != null && Number.isFinite(value));
  const volumes = rows.map((row) => row.trade_volume_24h_btc).filter((value): value is number => value != null && Number.isFinite(value));
  const countriesRepresented = new Set(rows.map((row) => row.country).filter(Boolean)).size;
  const columns: Column<ExchangeListItem>[] = [
    { key: "trustRank", header: "Trust Rank", align: "right", sort: (row) => row.trust_score_rank ?? Number.MAX_SAFE_INTEGER, className: "tabular-nums text-muted", render: (row) => row.trust_score_rank == null ? "—" : "#" + row.trust_score_rank },
    { key: "exchange", header: "Exchange", sticky: true, stickyLeft: 112, sort: (row) => row.name, render: (row) => <Link href={"/exchanges/" + encodeURIComponent(row.id)} className="flex min-w-52 items-center gap-3"><ExchangeImage src={row.image} name={row.name} /><span className="min-w-0 flex-1"><span title={row.name} className="block truncate font-semibold text-ink">{row.name}</span><span title={row.id} className="block truncate text-xs text-muted">{row.id}</span></span></Link> },
    { key: "trust", header: "Trust Score", sort: (row) => row.trust_score ?? -1, render: (row) => row.trust_score == null ? <span className="text-muted">—</span> : <TrustScore score={row.trust_score} /> },
    { key: "volume", header: "24h Volume (BTC)", align: "right", sort: (row) => row.trade_volume_24h_btc ?? -1, className: "font-semibold tabular-nums text-ink", render: (row) => btc(row.trade_volume_24h_btc) },
    { key: "country", header: "Country", sort: (row) => row.country ?? "", className: "max-w-48 truncate text-muted", render: (row) => <span title={row.country ?? undefined} className="block truncate">{row.country || "—"}</span> },
    { key: "year", header: "Established", align: "right", sort: (row) => row.year_established ?? 0, className: "tabular-nums text-muted", render: (row) => row.year_established ?? "—" },
    { key: "website", header: "Website", render: (row) => { const url = safeUrl(row.url); return url ? <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">Visit<ExternalLink className="size-3.5" /></a> : <span className="text-muted">—</span>; } },
    { key: "details", header: "", align: "right", render: (row) => <Link href={"/exchanges/" + encodeURIComponent(row.id)} aria-label={"View " + row.name} className="inline-flex size-8 items-center justify-center rounded-lg border border-line text-muted hover:bg-primary-soft hover:text-primary"><ArrowUpRight className="size-4" /></Link> },
  ];
  const previous = new URLSearchParams({ page: String(Math.max(1, page - 1)), per_page: String(perPage) });
  const next = new URLSearchParams({ page: String(page + 1), per_page: String(perPage) });
  return <div className="exchange-list-page space-y-6"><PageHeader title="Spot Exchanges" description="Explore exchanges with active trading volume on CoinGecko. Volume is reported in BTC." />
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"><MetricCard label="Exchanges on this page" value={rows.length} icon={<Globe />} hint={"Page " + page + " results"} /><MetricCard label="Highest trust · this page" value={trustScores.length ? Math.max(...trustScores) + " / 10" : "—"} icon={<ShieldCheck />} hint="CoinGecko score" /><MetricCard label="Highest 24h volume · this page" value={btc(volumes.length ? Math.max(...volumes) : null)} icon={<ArrowUpRight />} hint="BTC-denominated" /><MetricCard label="Countries · this page" value={countriesRepresented} icon={<Globe />} hint="Known countries only" /></div>
    <Card className="overflow-hidden"><div className="exchange-filterbar flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-end"><label className="flex min-w-48 flex-1 flex-col gap-1.5 text-xs font-medium text-muted">Search loaded page<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Exchange, ID, or country" className="h-11 rounded-xl border border-line bg-card px-3 text-sm text-ink placeholder:text-muted transition-[border-color,box-shadow] focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10" /></label><label className="flex flex-col gap-1.5 text-xs font-medium text-muted">Country<select value={country} onChange={(event) => setCountry(event.target.value)} className="h-11 rounded-xl border border-line bg-card px-3 text-sm text-ink transition-[border-color,box-shadow] focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"><option value="all">All countries</option>{countries.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><label className="flex flex-col gap-1.5 text-xs font-medium text-muted">Minimum trust score<input type="number" min="0" max="10" step="1" value={minimumTrust} onChange={(event) => setMinimumTrust(event.target.value)} className="h-11 w-36 rounded-xl border border-line bg-card px-3 text-sm text-ink tabular-nums transition-[border-color,box-shadow] focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10" placeholder="0–10" /></label><label className="flex flex-col gap-1.5 text-xs font-medium text-muted">Minimum volume (BTC)<input type="number" min="0" step="any" value={minimumVolume} onChange={(event) => setMinimumVolume(event.target.value)} className="h-11 w-40 rounded-xl border border-line bg-card px-3 text-sm text-ink tabular-nums transition-[border-color,box-shadow] focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10" placeholder="BTC" /></label><form action="/markets/exchanges" method="get" className="flex items-end gap-2"><input type="hidden" name="page" value="1" /><label className="flex flex-col gap-1.5 text-xs font-medium text-muted">Rows<select name="per_page" defaultValue={String(perPage)} className="h-11 rounded-xl border border-line bg-card px-3 text-sm text-ink tabular-nums"><option value="25">25</option><option value="50">50</option><option value="100">100</option><option value="250">250</option></select></label><button className="h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-inverse transition-colors hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Apply</button></form></div>
      {visibleRows.length ? <DataTable columns={columns} rows={visibleRows} rowKey={(row) => row.id} minWidth={1120} /> : <EmptyState title="No exchanges match these filters" description="Search and filters apply to exchanges loaded on this page." action={(query || country !== "all" || minimumTrust || minimumVolume) ? <button onClick={() => { setQuery(""); setCountry("all"); setMinimumTrust(""); setMinimumVolume(""); }} className="text-sm font-medium text-primary">Clear filters</button> : undefined} />}
      <div className="exchange-pagination flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-xs text-muted"><span>{visibleRows.length} shown · API page {page} · table headers sort loaded results</span><div className="flex gap-2"><Link aria-disabled={page <= 1} className={"inline-flex min-h-11 items-center gap-1 rounded-xl border border-line px-3 transition-colors " + (page <= 1 ? "pointer-events-none bg-soft text-muted opacity-60" : "text-ink hover:border-border-strong hover:bg-soft")} href={"/markets/exchanges?" + previous}><ChevronLeft className="size-4" />Previous</Link><Link aria-disabled={rows.length < perPage} className={"inline-flex min-h-11 items-center gap-1 rounded-xl border border-line px-3 transition-colors " + (rows.length < perPage ? "pointer-events-none bg-soft text-muted opacity-60" : "text-ink hover:border-border-strong hover:bg-soft")} href={"/markets/exchanges?" + next}>Next<ChevronRight className="size-4" /></Link></div></div>
    </Card><Attribution /></div>;
}

function tickerTime(ticker: ExchangeTicker) {
  return ticker.last_traded_at ? dateText(ticker.last_traded_at) : dateText(ticker.timestamp);
}
function TickerStatus({ ticker }: { ticker: ExchangeTicker }) {
  return <span className="flex flex-wrap gap-1">{ticker.is_stale === true && <StatusBadge tone="warning">Stale</StatusBadge>}{ticker.is_anomaly === true && <StatusBadge tone="danger">Anomaly</StatusBadge>}{ticker.is_stale == null && ticker.is_anomaly == null ? <span className="text-muted">—</span> : !ticker.is_stale && !ticker.is_anomaly && <StatusBadge tone="success">No flags</StatusBadge>}</span>;
}

export function TickerTable({ tickers, depth = false }: { tickers: ExchangeTicker[]; page?: number; depth?: boolean }) {
  const columns: Column<ExchangeTicker>[] = [
    { key: "pair", header: "Pair", sticky: true, sort: (row) => row.base + "/" + row.target, render: (row) => <span className="font-semibold text-ink">{row.base}/{row.target}</span> },
    { key: "price", header: "Last Price (USD equiv.)", align: "right", sort: (row) => row.converted_last?.usd ?? -1, className: "tabular-nums text-ink", render: (row) => numericPrice(row.converted_last?.usd) },
    { key: "volume", header: "24h Volume (USD equiv.)", align: "right", sort: (row) => row.converted_volume?.usd ?? -1, className: "tabular-nums text-ink", render: (row) => money(row.converted_volume?.usd) },
    { key: "spread", header: "Bid–Ask Spread", align: "right", sort: (row) => row.bid_ask_spread_percentage ?? Number.MAX_SAFE_INTEGER, render: (row) => row.bid_ask_spread_percentage == null ? "—" : row.bid_ask_spread_percentage.toFixed(4) + "%" },
    { key: "trust", header: "Ticker Trust", render: (row) => row.trust_score ? <StatusBadge tone={row.trust_score === "green" ? "success" : "warning"}>{row.trust_score}</StatusBadge> : <span className="text-muted">—</span> },
    { key: "time", header: "Last Traded", sort: (row) => row.last_traded_at ?? row.timestamp ?? "", className: "text-muted", render: (row) => tickerTime(row) },
    { key: "status", header: "Market Status", render: (row) => <TickerStatus ticker={row} /> },
  ];
  if (depth) {
    columns.push({ key: "up", header: "Cost to Move Up (USD)", align: "right", render: (row) => money(row.cost_to_move_up_usd) });
    columns.push({ key: "down", header: "Cost to Move Down (USD)", align: "right", render: (row) => money(row.cost_to_move_down_usd) });
  }
  columns.push({ key: "trade", header: "Trade Link", align: "right", render: (row) => { const url = safeUrl(row.trade_url); return url ? <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">Open<ExternalLink className="size-3.5" /></a> : <span className="text-muted">—</span>; } });
  return tickers.length ? <DataTable columns={columns} rows={tickers} rowKey={(row) => (row.market?.identifier ?? "market") + "-" + row.base + "-" + row.target + "-" + (row.coin_id ?? "")} minWidth={depth ? 1500 : 1250} /> : <EmptyState title="No trading pairs returned" description="CoinGecko returned no tickers for this exchange and filter." />;
}

export function ExchangePairsExplorer({ exchangeId, exchangeName, initial, page, order, coinIds, depth }: { exchangeId: string; exchangeName: string; initial: ExchangeTickersResponse; page: number; order: ExchangeTickerOrder; coinIds: string; depth: boolean }) {
  const previous = new URLSearchParams({ page: String(Math.max(1, page - 1)), order });
  const next = new URLSearchParams({ page: String(page + 1), order });
  if (coinIds) { previous.set("coin_ids", coinIds); next.set("coin_ids", coinIds); }
  if (depth) { previous.set("depth", "true"); next.set("depth", "true"); }
  const href = "/exchanges/" + encodeURIComponent(exchangeId) + "/pairs";
  return <div className="space-y-6"><PageHeader leading={<ExchangeImage name={exchangeName} size={48} />} title={exchangeName + " Trading Pairs"} description="Spot exchange tickers with CoinGecko USD-equivalent conversions and stale/anomaly flags." actions={<Link href={"/exchanges/" + encodeURIComponent(exchangeId)} className="inline-flex h-9 items-center gap-2 rounded-xl border border-line bg-card px-3 text-sm text-ink hover:bg-soft"><ArrowLeft className="size-4" />Exchange overview</Link>} />
    <form action={href} method="get" className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 sm:flex-row sm:items-end"><input type="hidden" name="page" value="1" /><label className="flex min-w-48 flex-1 flex-col gap-1.5 text-xs text-muted">Coin ID filter<input name="coin_ids" defaultValue={coinIds} placeholder="bitcoin,ethereum" className="h-10 rounded-xl border border-line bg-card px-3 text-sm text-ink" /></label><label className="flex flex-col gap-1.5 text-xs text-muted">Order<select name="order" defaultValue={order} className="h-10 rounded-xl border border-line bg-card px-3 text-sm text-ink">{[["volume_desc", "Volume: Highest First"], ["volume_asc", "Volume: Lowest First"], ["market_cap_desc", "Market Cap: Highest First"], ["market_cap_asc", "Market Cap: Lowest First"], ["last_traded_at_desc", "Last Traded: Newest"], ["last_traded_at_asc", "Last Traded: Oldest"], ["base_target", "Base / Target: Stable Paging"]].map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label className="flex items-center gap-2 pb-2 text-xs text-muted"><input type="checkbox" name="depth" value="true" defaultChecked={depth} />Request depth data</label><button className="h-10 rounded-xl bg-primary px-4 text-sm font-medium text-inverse">Apply</button></form>
    <Card className="overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 text-xs text-muted"><span>Up to 100 tickers · API page {page}{depth ? " · order-book depth requested" : ""}</span><span>Prices and volume below are USD equivalents</span></div><TickerTable tickers={initial.tickers} depth={depth} /><div className="flex items-center justify-between border-t border-line px-4 py-3 text-xs text-muted"><span>Page size 100 · no total result count assumed</span><div className="flex gap-2"><Link aria-disabled={page <= 1} className={"inline-flex h-9 items-center gap-1 rounded-xl border border-line px-3 " + (page <= 1 ? "pointer-events-none opacity-50" : "hover:bg-soft")} href={href + "?" + previous}><ChevronLeft className="size-4" />Previous</Link><Link aria-disabled={initial.tickers.length < 100} className={"inline-flex h-9 items-center gap-1 rounded-xl border border-line px-3 " + (initial.tickers.length < 100 ? "pointer-events-none opacity-50" : "hover:bg-soft")} href={href + "?" + next}>Next<ChevronRight className="size-4" /></Link></div></div></Card><Attribution /></div>;
}

const CHART_DAYS: Record<string, number> = { "1D": 1, "7D": 7, "14D": 14, "30D": 30, "90D": 90, "180D": 180, "1Y": 365 };

function ExchangeVolumeHistory({ exchangeId, initialDays, initialPoints, initialError = false }: { exchangeId: string; initialDays: number; initialPoints: ExchangeVolumeChartPoint[]; initialError?: boolean }) {
  const controls = useChartControls();
  const timeframe = controls?.timeframe ?? "7D";
  const days = CHART_DAYS[timeframe] ?? 7;
  const [data, setData] = useState(initialPoints);
  const [dataDays, setDataDays] = useState(initialDays);
  const [errorDays, setErrorDays] = useState<number | null>(initialError ? initialDays : null);
  const cache = useRef(new Map<number, ExchangeVolumeChartPoint[]>([[initialDays, initialPoints]]));
  const load = useCallback(async (targetDays: number, retry = false) => {
    if (!retry && cache.current.has(targetDays)) {
      setData(cache.current.get(targetDays)!);
      setDataDays(targetDays);
      setErrorDays(null);
      return;
    }
    try {
      const response = await fetch("/api/exchanges/" + encodeURIComponent(exchangeId) + "/volume-chart?days=" + targetDays);
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? "Unable to load volume history.");
      const points = json.data as ExchangeVolumeChartPoint[];
      cache.current.set(targetDays, points);
      setData(points);
      setDataDays(targetDays);
      setErrorDays(null);
    } catch {
      setErrorDays(targetDays);
    }
  }, [exchangeId]);
  useEffect(() => {
    if (days !== dataDays && errorDays !== days) void load(days);
  }, [days, dataDays, errorDays, load]);
  const points = data.filter((point) => Number.isFinite(point.timestamp) && Number.isFinite(point.volume) && point.volume >= 0).map((point) => ({ time: Math.floor(point.timestamp / 1000) as import("lightweight-charts").UTCTimestamp, value: point.volume }));
  const formatVolume = useCallback((value: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 3 }).format(value) + " BTC", []);
  const loading = dataDays !== days && errorDays !== days;
  return <div className="relative min-h-[300px]">{loading ? <div role="status" aria-label="Loading volume chart" className="space-y-3 py-8"><div className="cv-skeleton h-5 w-40 rounded" /><div className="cv-skeleton h-56 w-full rounded-xl" /></div> : errorDays === days ? <EmptyState icon={<TriangleAlert />} title="Volume history is unavailable" description="CoinGecko could not provide BTC volume for this period." action={<button onClick={() => void load(days, true)} className="inline-flex items-center gap-2 text-sm font-medium text-primary"><RefreshCw className="size-4" />Retry</button>} /> : points.length ? <LightweightChart data={points} kind="histogram" height={300} formatValue={formatVolume} ariaLabel={"Trading volume in BTC, " + timeframe} /> : <EmptyState title="No volume history for this period" description="CoinGecko returned no chart samples for the selected period." />}</div>;
}

function twitterUrl(handle?: string | null) {
  if (!handle) return undefined;
  const cleaned = handle.replace(/^@/, "");
  return /^[a-z0-9_]{1,30}$/i.test(cleaned) ? "https://x.com/" + encodeURIComponent(cleaned) : undefined;
}

export function ExchangeProfileView({ exchangeId, exchange: e, volumeDays, volumePoints, volumeError = false }: { exchangeId: string; exchange: ExchangeDetails; volumeDays: number; volumePoints: ExchangeVolumeChartPoint[]; volumeError?: boolean }) {
  const socials = [["Website", safeUrl(e.url)], ["X", twitterUrl(e.twitter_handle)], ["Facebook", safeUrl(e.facebook_url)], ["Reddit", safeUrl(e.reddit_url)], ["Telegram", safeUrl(e.telegram_url)], ["Slack", safeUrl(e.slack_url)], ["Other profile", safeUrl(e.other_url_1)], ["Other profile", safeUrl(e.other_url_2)]].filter((item): item is [string, string] => Boolean(item[1]));
  const embedded = (e.tickers ?? []).slice(0, 8);
  const description = e.description?.trim().replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  return <div className="space-y-6"><PageHeader leading={<ExchangeImage src={e.image} name={e.name} size={56} />} title={e.name} badge={<span className="flex flex-wrap items-center gap-2">{e.trust_score_rank == null ? <StatusBadge>Trust rank unavailable</StatusBadge> : <StatusBadge tone="primary">Trust Rank #{e.trust_score_rank}</StatusBadge>}{e.trust_score == null ? <StatusBadge>Score unavailable</StatusBadge> : <StatusBadge tone="success"><BadgeCheck className="size-3" /> CoinGecko Trust {e.trust_score}/10</StatusBadge>}</span>} description={[e.country, e.year_established ? "Established " + e.year_established : null].filter(Boolean).join(" · ") || "Exchange profile from CoinGecko"} actions={<Link href={"/exchanges/" + encodeURIComponent(exchangeId) + "/pairs"} className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-inverse">Trading pairs<ArrowUpRight className="size-4" /></Link>} />
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-5"><MetricCard label="24h Trading Volume" value={btc(e.trade_volume_24h_btc)} icon={<ArrowUpRight />} hint="Reported in BTC" /><MetricCard label="Coins" value={e.coins == null ? "—" : formatNumber(e.coins)} icon={<Globe />} hint="CoinGecko details" /><MetricCard label="Trading Pairs" value={e.pairs == null ? "—" : formatNumber(e.pairs)} icon={<ArrowUpRight />} hint="CoinGecko details" /><MetricCard label="Trust Score" value={e.trust_score == null ? "—" : e.trust_score + "/10"} icon={<ShieldCheck />} hint="CoinGecko assessment" /><MetricCard label="Trust Rank" value={e.trust_score_rank == null ? "—" : "#" + e.trust_score_rank} icon={<BadgeCheck />} hint="Not a volume rank" /></div>
    <ChartContainer title="Trading Volume (BTC)" subtitle={e.name + " · volume is denominated in BTC"} timeframes={["1D", "7D", "14D", "30D", "90D", "180D", "1Y"]} defaultTimeframe="7D" hideToolbar><ExchangeVolumeHistory exchangeId={exchangeId} initialDays={volumeDays} initialPoints={volumePoints} initialError={volumeError} /></ChartContainer>
    <div className="grid gap-6 xl:grid-cols-3"><Card className="xl:col-span-2"><CardHeader title={"About " + e.name} subtitle="Exchange description supplied by CoinGecko" />{description ? <p className="whitespace-pre-line p-5 text-sm leading-6 text-muted">{description}</p> : <p className="p-5 text-sm text-muted">Description unavailable.</p>}</Card><Card><CardHeader title="Profile and status" />
      <dl className="space-y-3 p-5 text-sm"><div className="flex justify-between gap-4"><dt className="text-muted">Country</dt><dd className="text-right text-ink">{e.country || "—"}</dd></div><div className="flex justify-between gap-4"><dt className="text-muted">Established</dt><dd className="text-right tabular-nums text-ink">{e.year_established ?? "—"}</dd></div><div className="flex justify-between gap-4"><dt className="text-muted">Centralized</dt><dd className="text-right text-ink">{e.centralized == null ? "—" : e.centralized ? "Yes" : "No"}</dd></div><div className="flex justify-between gap-4"><dt className="text-muted">Trading incentive</dt><dd className="text-right text-ink">{e.has_trading_incentive == null ? "—" : e.has_trading_incentive ? "Yes" : "No"}</dd></div></dl>
      {e.public_notice?.trim() && <div className="border-t border-line p-4"><h3 className="flex items-center gap-2 text-xs font-semibold text-warning"><ShieldAlert className="size-4" />Public notice</h3><p className="mt-2 text-sm text-muted">{e.public_notice}</p></div>}{e.alert_notice?.trim() && <div className="border-t border-line p-4"><h3 className="flex items-center gap-2 text-xs font-semibold text-danger"><TriangleAlert className="size-4" />Alert notice</h3><p className="mt-2 text-sm text-muted">{e.alert_notice}</p></div>}
    </Card></div>
    {socials.length > 0 && <Card><CardHeader title="Official links" /><div className="flex flex-wrap gap-2 p-5">{socials.map(([label, url], index) => <a key={label + index} href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm text-primary hover:bg-soft">{label}<ExternalLink className="size-4" /></a>)}</div></Card>}
    <Card className="overflow-hidden"><CardHeader title={"Top trading pairs on " + e.name} subtitle="Tickers embedded in the exchange detail response" action={<Link href={"/exchanges/" + encodeURIComponent(exchangeId) + "/pairs"} className="text-sm font-medium text-primary">View all pairs →</Link>} />{embedded.length ? <TickerTable tickers={embedded} /> : <EmptyState title="No trading pairs embedded" description="CoinGecko did not return tickers in the exchange details response." />}</Card><Attribution /></div>;
}
