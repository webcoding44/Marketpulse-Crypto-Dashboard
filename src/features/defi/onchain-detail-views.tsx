import Link from "next/link";
import { Activity, Droplets, ExternalLink, Layers } from "lucide-react";
import type { UTCTimestamp } from "lightweight-charts";
import { CandlestickChart } from "@/components/charts/lightweight-chart";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import { CoinLogo } from "@/components/shared/coin-logo";
import { DataTable, type Column } from "@/components/shared/data-table";
import { CopyAddress } from "@/features/defi/defi-tables";
import { formatPrice, shortAddress, usdCompact } from "@/lib/utils";
import type { OhlcvPoint, OnchainPool, OnchainTokenMarket, OnchainTrade, RecentlyUpdatedToken } from "@/lib/coingecko/onchain-types";

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl border border-line bg-soft/40 p-4"><div className="text-xs text-muted">{label}</div><div className="mt-1.5 text-base font-semibold tabular-nums text-ink">{value}</div></div>;
}
const price = (value: number | null) => value === null ? "—" : formatPrice(value);
const usd = (value: number | null) => value === null ? "—" : usdCompact(value);

function PoolCandles({ points }: { points: OhlcvPoint[] }) {
  if (!points.length) return <div className="flex h-[340px] items-center justify-center rounded-xl border border-line text-sm text-muted">No OHLCV history is available for this timeframe.</div>;
  const candles = points.map((point) => ({ time: point.time as UTCTimestamp, value: point.close, open: point.open, high: point.high, low: point.low, close: point.close }));
  return <CandlestickChart data={candles} height={340} formatValue={formatPrice} ariaLabel="CoinGecko onchain pool OHLCV candlestick chart" />;
}

export function LivePoolDetail({ pool, points, trades, timeframe, aggregate, ohlcvUnavailable, tradesUnavailable }: { pool: OnchainPool; points: OhlcvPoint[]; trades: OnchainTrade[]; timeframe: "day" | "hour" | "minute"; aggregate: number; ohlcvUnavailable: boolean; tradesUnavailable: boolean }) {
  const pair = `${pool.baseTokenSymbol ?? "?"}/${pool.quoteTokenSymbol ?? "?"}`;
  const timeframes: { unit: "day" | "hour" | "minute"; agg: number; label: string }[] = [{ unit: "minute", agg: 1, label: "1m" }, { unit: "minute", agg: 5, label: "5m" }, { unit: "minute", agg: 15, label: "15m" }, { unit: "hour", agg: 1, label: "1h" }, { unit: "hour", agg: 4, label: "4h" }, { unit: "hour", agg: 12, label: "12h" }, { unit: "day", agg: 1, label: "1d" }];
  const tradeColumns: Column<OnchainTrade>[] = [
    { key: "time", header: "Time", render: (trade) => trade.timestamp ? new Date(trade.timestamp).toLocaleString() : "—" },
    { key: "kind", header: "Type", render: (trade) => <span className="capitalize">{trade.kind ?? "—"}</span> },
    { key: "amount", header: "Volume USD", align: "right", sort: (trade) => trade.volumeUsd ?? -Infinity, render: (trade) => usd(trade.volumeUsd) },
    { key: "hash", header: "Transaction", render: (trade) => trade.txHash ? <span className="font-mono text-xs text-muted" title={trade.txHash}>{shortAddress(trade.txHash)}</span> : "—" },
    { key: "flag", header: "Provider flag", render: (trade) => trade.anomalous ? <span className="rounded bg-warning-soft px-2 py-1 text-xs text-warning">Anomalous</span> : <span className="text-muted">—</span> },
  ];
  return <div className="space-y-6">
    <PageHeader title={pool.name} description={`Pool on ${pool.networkName ?? pool.networkId} · ${pool.dexName ?? "DEX not provided"}`} leading={<span className="flex -space-x-2"><CoinLogo symbol={(pool.baseTokenSymbol ?? "?").toUpperCase()} color="var(--palette-ethereum)" image={pool.baseTokenImage} size={38} /><CoinLogo symbol={(pool.quoteTokenSymbol ?? "?").toUpperCase()} color="var(--palette-usdc)" image={pool.quoteTokenImage} size={38} /></span>} actions={<CopyAddress value={pool.address} short={false} />} />
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4"><Stat label="Base token price (USD)" value={price(pool.basePriceUsd)} /><Stat label="Quote token price (USD)" value={price(pool.quotePriceUsd)} /><Stat label="24h volume" value={usd(pool.volume24h)} /><Stat label="Pool reserve" value={usd(pool.reserveUsd)} /><Stat label="FDV" value={usd(pool.fdvUsd)} /><Stat label="Market cap" value={usd(pool.marketCapUsd)} /><Stat label="24h transactions" value={pool.transactions24h?.toLocaleString() ?? "—"} /><Stat label="Created" value={pool.createdAt ? new Date(pool.createdAt).toLocaleString() : "—"} /></div>
    <Card className="overflow-hidden"><CardHeader title={`${pair} · OHLCV`} subtitle="USD price candles from CoinGecko / GeckoTerminal" icon={<Activity />} /><div className="flex flex-wrap gap-2 px-5 pt-4">{timeframes.map((item) => <Link key={item.label} href={`/defi/pools/${encodeURIComponent(`${pool.networkId}__${pool.address}`)}?timeframe=${item.unit}&aggregate=${item.agg}`} aria-current={timeframe === item.unit && aggregate === item.agg ? "page" : undefined} className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${timeframe === item.unit && aggregate === item.agg ? "border-primary bg-primary-soft text-primary" : "border-line text-muted hover:bg-soft"}`}>{item.label}</Link>)}</div><div className="p-5">{ohlcvUnavailable ? <p role="status" className="flex h-[340px] items-center justify-center rounded-xl border border-line text-sm text-muted">OHLCV history could not be loaded. Try another timeframe or retry.</p> : <PoolCandles points={points} />}</div></Card>
    <Card className="overflow-hidden"><CardHeader title="Recent Pool Trades" subtitle="Recent provider-reported swaps" icon={<Layers />} />{tradesUnavailable ? <p role="status" className="px-5 py-8 text-center text-sm text-muted">Recent trades could not be loaded.</p> : <DataTable columns={tradeColumns} rows={trades} rowKey={(trade) => trade.id || `${trade.timestamp}-${trade.txHash}`} minWidth={750} emptyTitle="No recent trades" emptyDescription="No trade records were returned for this pool." />}</Card>
    <p className="text-xs text-muted">Onchain data powered by <a className="text-primary hover:underline" href="https://www.geckoterminal.com/" target="_blank" rel="noreferrer">CoinGecko / GeckoTerminal</a>.</p>
  </div>;
}

function record(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function safeUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try { const parsed = new URL(value); return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : null; } catch { return null; }
}

export function LiveTokenDetail({ token, metadata, pools, networkName, info }: { token: OnchainTokenMarket; metadata: RecentlyUpdatedToken | null; pools: OnchainPool[]; networkName: string; info: Record<string, unknown> | null }) {
  const attributes = info && record(info.attributes) ? info.attributes : info ?? {};
  const description = typeof attributes.description === "string" ? attributes.description : null;
  const rawLinks = record(attributes.links) ? attributes.links : {};
  const links = Object.entries(rawLinks).flatMap(([label, value]) => {
    const href = safeUrl(value);
    return href ? [{ label, href }] : [];
  });
  return <div className="space-y-6">
    <PageHeader title={token.name ?? metadata?.name ?? "Onchain Token"} description={`${token.symbol ?? metadata?.symbol ?? "—"} · ${networkName}`} leading={<CoinLogo symbol={(token.symbol ?? metadata?.symbol ?? "?").toUpperCase()} color="var(--palette-series-purple)" image={token.imageUrl ?? metadata?.imageUrl} size={48} />} actions={<CopyAddress value={token.address} short={false} />} />
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4"><Stat label="Price USD" value={price(token.priceUsd)} /><Stat label="Market Cap" value={usd(token.marketCapUsd)} /><Stat label="FDV" value={usd(token.fdvUsd)} /><Stat label="24h Volume" value={usd(token.volume24hUsd)} /><Stat label="Total Reserve" value={usd(token.reserveUsd)} /><Stat label="Total Supply" value={token.totalSupply?.toLocaleString() ?? "—"} /><Stat label="Normalized Supply" value={token.normalizedTotalSupply?.toLocaleString() ?? "—"} /><Stat label="Last Trade" value={token.lastTradeAt ? new Date(token.lastTradeAt).toLocaleString() : "—"} /></div>
    <div className="grid gap-6 xl:grid-cols-2"><Card><CardHeader title="Token Details" subtitle="Recently updated onchain metadata" /><div className="space-y-3 p-5 text-sm"><p><span className="text-muted">Network ID</span><span className="float-right font-medium text-ink">{metadata?.networkId ?? "—"}</span></p><p><span className="text-muted">Contract</span><span className="float-right font-mono text-xs text-ink">{shortAddress(token.address)}</span></p><p><span className="text-muted">Decimals</span><span className="float-right text-ink">{metadata?.decimals ?? "—"}</span></p><p><span className="text-muted">CoinGecko ID</span><span className="float-right text-ink">{metadata?.coinId ?? "—"}</span></p><p><span className="text-muted">GeckoTerminal Score</span><span className="float-right text-ink">{metadata?.score ?? "—"} <span className="text-xs text-muted">(not a safety guarantee)</span></span></p>{description && <p className="border-t border-line pt-3 text-muted">{description}</p>}{links.length > 0 && <div className="flex flex-wrap gap-3 border-t border-line pt-3">{links.map((item) => <a key={item.label} href={item.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">{item.label}<ExternalLink className="size-3" /></a>)}</div>}</div></Card><Card className="overflow-hidden"><CardHeader title="Top Liquidity Pools" subtitle="Network-specific token pools" icon={<Droplets />} /><div className="divide-y divide-line">{pools.slice(0, 8).map((pool) => <Link key={pool.id} href={`/defi/pools/${encodeURIComponent(`${pool.networkId}__${pool.address}`)}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-soft"><span className="truncate font-medium text-ink">{pool.name}</span><span className="flex shrink-0 items-center gap-3 text-xs text-muted">{usd(pool.reserveUsd)} <ExternalLink className="size-3" /></span></Link>)}{pools.length === 0 && <p className="px-5 py-8 text-center text-sm text-muted">No token pools were returned.</p>}</div></Card></div>
    <p className="text-xs text-muted">Onchain data powered by <a className="text-primary hover:underline" href="https://www.geckoterminal.com/" target="_blank" rel="noreferrer">CoinGecko / GeckoTerminal</a>. GeckoTerminal Score does not guarantee token safety.</p>
  </div>;
}
