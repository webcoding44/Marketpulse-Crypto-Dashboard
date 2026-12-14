import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bitcoin, Boxes, Building2, ChartNoAxesCombined, Coins, ExternalLink, Layers3, Landmark, PieChart, Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { LightweightChart } from "@/components/charts/lightweight-chart";
import { PriceChangeIndicator } from "@/components/shared/price-change-indicator";
import { AssetCell, ChangeCell, TypeBadge } from "@/components/shared/market-cells";
import { usdCompact, formatNumber, formatPrice } from "@/lib/utils";
import type { CoinMarketData, CoinCategory, TrendingCoin } from "@/lib/coingecko/market-types";
import type { ExchangeListItem } from "@/lib/coingecko/exchange-types";
import type { DerivativeTicker, DerivativesTrackingOptions } from "@/lib/coingecko/derivatives-types";
import type { OnchainNetwork, OnchainPool, GlobalDefiData } from "@/lib/coingecko/onchain-types";
import type { TrendingNftItem } from "@/lib/coingecko/nft-types";
import type { RwaMarketItem } from "@/lib/coingecko/rwa-types";
import type { OverviewDashboardData } from "./overview-aggregation";
import { BitcoinPriceChart } from "./bitcoin-price-chart";
import { OverviewRetry } from "./overview-retry";

const compact = (n: number | null | undefined) => n == null ? "N/A" : usdCompact(n);
const pct = (n: number | null | undefined) => n == null ? "N/A" : `${n > 0 ? "+" : ""}${n.toFixed(2)}%`;
const price = (n: number | null) => n == null ? "N/A" : formatPrice(n);

function SectionError({ message }: { message?: string | null }) {
  if (!message) return null;
  return <div className="m-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-warning/25 bg-warning-soft/40 p-3 text-xs text-muted"><span>{message}</span><OverviewRetry /></div>;
}
function Empty({ label = "No data available" }: { label?: string }) {
  return <div className="p-5 text-center text-sm text-muted">{label}</div>;
}
function SectionLink({ href, children }: { href: string; children: string }) {
  return <Link href={href} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">{children}<ArrowRight className="size-3.5" /></Link>;
}
function CoinIdentity({ coin, compact = false }: { coin: Pick<CoinMarketData, "id" | "name" | "symbol" | "image">; compact?: boolean }) {
  return <Link href={`/coins/${encodeURIComponent(coin.id)}`} className="flex min-w-0 items-center gap-2.5 hover:text-primary">
    {coin.image ? <Image src={coin.image} alt="" width={compact ? 30 : 34} height={compact ? 30 : 34} unoptimized className="size-8 shrink-0 rounded-full" /> : <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[10px] font-bold text-primary">{coin.symbol.slice(0, 3).toUpperCase()}</span>}
    <span className="min-w-0"><span className="block truncate text-xs font-semibold text-ink">{coin.name}</span><span className="text-[10px] uppercase text-muted">{coin.symbol}</span></span>
  </Link>;
}
function Spark({ values, positive }: { values: number[] | null; positive: boolean }) {
  const data = (values ?? []).filter(Number.isFinite).slice(-30).map((value, i) => ({ time: (i + 1) as never, value }));
  return data.length > 1 ? <LightweightChart data={data} height={34} width={82} color={positive ? "var(--positive)" : "var(--negative)"} showScales={false} showTooltip={false} ariaLabel="Seven day price sparkline" /> : <span className="text-muted">—</span>;
}
function MarketTape({ metrics }: { metrics: { label: string; value: string; change?: number | null }[] }) {
  const [lead, ...rest] = metrics;
  return <section className="mp-market-tape" aria-label="Global market statistics">
    {lead && <div className="mp-tape-lead"><span className="mp-tape-label">{lead.label}</span><strong className="mp-tape-lead-value">{lead.value}</strong>{lead.change != null && <span className="mp-tape-change"><PriceChangeIndicator value={lead.change} variant="text" /><span>24h</span></span>}</div>}
    {rest.map((item) => <div key={item.label} className="mp-tape-cell"><span className="mp-tape-label">{item.label}</span><strong className="mp-tape-value">{item.value}</strong>{item.change != null && <span className="mp-tape-change"><PriceChangeIndicator value={item.change} variant="text" /><span>24h</span></span>}</div>)}
  </section>;
}
const OVERVIEW_SECTIONS = [
  ["Market chart", "market-chart"], ["Top assets", "top-assets"], ["Market movers", "market-movers"],
  ["Categories", "categories"], ["Exchanges & derivatives", "venues"], ["DeFi", "defi"], ["NFTs", "nfts"], ["Real-world assets", "rwa"],
] as const;
function OverviewSectionNav() {
  return <nav aria-label="Overview sections" className="mp-overview-nav no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
    <ul className="mp-overview-tabs flex w-max items-center gap-1">{OVERVIEW_SECTIONS.map(([label, target]) => <li key={target}><a href={`#${target}`} className="mp-overview-tab inline-flex min-h-11 items-center whitespace-nowrap border-b-2 border-transparent px-3 text-[12px] font-medium text-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{label}</a></li>)}</ul>
  </nav>;
}
function Composition({ btc, eth }: { btc: number | null; eth: number | null }) {
  if (btc === null || eth === null || btc < 0 || eth < 0 || btc + eth > 100) return <Empty label="Market dominance breakdown is unavailable." />;
  const parts = [{ name: "Bitcoin", value: btc, color: "var(--palette-bitcoin)" }, { name: "Ethereum", value: eth, color: "var(--palette-ethereum)" }, { name: "Other", value: Math.max(0, 100 - btc - eth), color: "var(--palette-neutral-chart)" }];
  const circumference = 2 * Math.PI * 42;
  let offset = 0;
  return <div className="mp-composition"><div className="mp-composition-visual"><svg viewBox="0 0 100 100" className="size-full -rotate-90" role="img" aria-label={parts.map((part) => `${part.name} ${part.value.toFixed(1)} percent`).join(", ")}><circle cx="50" cy="50" r="42" fill="none" stroke="var(--soft)" strokeWidth="10" />{parts.map((part) => { const length = circumference * part.value / 100; const element = <circle key={part.name} cx="50" cy="50" r="42" fill="none" stroke={part.color} strokeWidth="10" strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={-offset} strokeLinecap="butt" />; offset += length; return element; })}</svg><div className="mp-composition-total"><strong>100%</strong><span>of market cap</span></div></div><ul className="mp-composition-legend">{parts.map((part) => <li key={part.name}><span className="mp-legend-swatch" style={{ background: part.color }} /><span>{part.name}</span><strong>{part.value.toFixed(1)}%</strong></li>)}</ul></div>;
}
function Featured({ coins }: { coins: CoinMarketData[] }) {
  const wanted = ["bitcoin", "ethereum", "solana", "binancecoin"];
  const ordered = wanted.flatMap((id) => { const coin = coins.find((item) => item.id === id); return coin ? [coin] : []; });
  return <div className="mp-featured-assets">{ordered.map((coin) => <article key={coin.id} className="mp-featured-asset"><div className="mp-featured-identity"><CoinIdentity coin={coin} /></div><div className="mp-featured-quote"><strong>{price(coin.current_price)}</strong>{coin.price_change_percentage_24h_in_currency === null ? <span className="text-muted">24h —</span> : <PriceChangeIndicator value={coin.price_change_percentage_24h_in_currency} />}</div><div className="mp-featured-foot"><span>Mkt cap {compact(coin.market_cap)}</span><Spark values={coin.sparkline_in_7d?.price ?? null} positive={(coin.price_change_percentage_24h_in_currency ?? 0) >= 0} /></div></article>)}</div>;
}
function MarketTable({ coins }: { coins: CoinMarketData[] }) {
  const headers = ["Rank / Asset", "Price", "1h", "24h", "7d", "24h Volume", "Market Cap", "7d Trend"];
  return <div className="mp-overview-table-wrap max-h-[70vh] overflow-auto overscroll-contain" role="region" aria-label="Top cryptocurrencies table" tabIndex={0}><table className="mp-overview-table w-full min-w-[850px] border-separate border-spacing-0 text-left">
    <thead className="sticky top-0 z-20 bg-soft/95 backdrop-blur"><tr className="text-[10px] uppercase tracking-wide text-muted">{headers.map((label, index) => <th key={label} scope="col" className={`border-y border-line px-3 py-3 font-semibold ${index === 0 ? "sticky left-0 z-30 bg-soft/95 pl-4" : index === 7 ? "pr-4 text-right" : "text-right"} ${index === 0 ? "text-left" : ""}`}>{label}</th>)}</tr></thead>
    <tbody>{coins.map((coin) => <tr key={coin.id} className="group hover:bg-primary-soft/25">
      <td className="sticky left-0 z-[1] border-b border-line/70 bg-card px-4 py-2.5 group-hover:bg-soft"><div className="flex min-w-[220px] items-center gap-2"><span className="w-5 shrink-0 text-right text-[10px] tabular-nums text-muted">{coin.market_cap_rank ?? "—"}</span><CoinIdentity compact coin={coin} /></div></td>
      <td className="whitespace-nowrap border-b border-line/70 px-3 py-2.5 text-right text-xs font-semibold tabular-nums text-ink">{price(coin.current_price)}</td>
      <td className="whitespace-nowrap border-b border-line/70 px-3 py-2.5 text-right text-xs"><ChangeCell value={coin.price_change_percentage_1h_in_currency} /></td>
      <td className="whitespace-nowrap border-b border-line/70 px-3 py-2.5 text-right text-xs"><ChangeCell value={coin.price_change_percentage_24h_in_currency} /></td>
      <td className="whitespace-nowrap border-b border-line/70 px-3 py-2.5 text-right text-xs"><ChangeCell value={coin.price_change_percentage_7d_in_currency} /></td>
      <td className="whitespace-nowrap border-b border-line/70 px-3 py-2.5 text-right text-xs tabular-nums text-muted">{coin.total_volume == null || coin.total_volume === 0 ? "N/A" : compact(coin.total_volume)}</td>
      <td className="whitespace-nowrap border-b border-line/70 px-3 py-2.5 text-right text-xs tabular-nums text-ink">{coin.market_cap == null ? "N/A" : compact(coin.market_cap)}</td>
      <td className="border-b border-line/70 px-4 py-2.5 text-right"><span className="inline-flex justify-end"><Spark values={coin.sparkline_in_7d?.price ?? null} positive={(coin.price_change_percentage_7d_in_currency ?? 0) >= 0} /></span></td>
    </tr>)}</tbody></table>{coins.length === 0 && <Empty label="Cryptocurrency market data is unavailable." />}</div>;
}
function CoinRanking({ title, rows, icon, error }: { title: string; rows: CoinMarketData[] | TrendingCoin[]; icon: typeof Sparkles; error?: string | null }) {
  const trending = rows.length > 0 && "item" in rows[0];
  const Icon = icon;
  return <Card className="mp-ranking-panel h-full overflow-hidden"><CardHeader title={title} subtitle={trending ? "Search popularity · CoinGecko" : "Loaded market-list rankings"} icon={<Icon />} action={<SectionLink href={trending ? "/markets?tab=trending" : "/markets?tab=gainers"}>{trending ? "All trending" : "All movers"}</SectionLink>} />{error ? <SectionError message={error} /> : rows.length ? <ol className="mp-ranking-list">{rows.map((row, index) => { const coin = trending ? (row as TrendingCoin).market : row as CoinMarketData; const item = trending ? (row as TrendingCoin).item : null; const id = coin?.id ?? item?.id; const name = coin?.name ?? item?.name; const symbol = coin?.symbol ?? item?.symbol; const image = coin?.image ?? item?.thumb; const change = coin?.price_change_percentage_24h_in_currency ?? item?.data?.price_change_percentage_24h?.usd ?? null; return <li key={id ?? index}><Link href={`/coins/${encodeURIComponent(id ?? "")}`} className="mp-ranking-row"><span className="mp-rank-number">{String(index + 1).padStart(2, "0")}</span>{image ? <Image src={image} alt="" width={30} height={30} unoptimized className="size-8 rounded-full" /> : <span className="size-8 rounded-full bg-soft" />}<span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold text-ink">{name}</span><span className="text-[11px] uppercase text-muted">{symbol}{(coin?.market_cap_rank ?? item?.market_cap_rank) ? ` · #${coin?.market_cap_rank ?? item?.market_cap_rank}` : ""}</span></span><span className="mp-ranking-quote"><strong>{price(coin?.current_price ?? item?.data?.price ?? null)}</strong>{change === null ? <span className="text-muted">24h —</span> : <PriceChangeIndicator value={change} />}</span></Link></li>; })}</ol> : <Empty />}</Card>;
}
function Movers({ title, rows, positive }: { title: string; rows: CoinMarketData[]; positive: boolean }) {
  return <Card className={`mp-mover-panel h-full overflow-hidden ${positive ? "is-positive" : "is-negative"}`}><CardHeader title={title} subtitle="Ranked by 24h change · $50K volume floor" icon={positive ? <TrendingUp /> : <TrendingDown />} />{rows.length ? <ol className="mp-ranking-list">{rows.map((coin, index) => <li key={coin.id}><div className="mp-ranking-row"><span className="mp-rank-number">{String(index + 1).padStart(2, "0")}</span><CoinIdentity compact coin={coin} /><span className="mp-mover-quote"><strong>{price(coin.current_price)}</strong>{coin.price_change_percentage_24h_in_currency === null ? <span className="text-muted">—</span> : <PriceChangeIndicator value={coin.price_change_percentage_24h_in_currency} />}</span></div></li>)}</ol> : <Empty label="No qualifying movers in the loaded market results." />}</Card>;
}
function Categories({ rows }: { rows: CoinCategory[] }) {
  const peak = Math.max(...rows.map((item) => item.market_cap ?? 0), 1);
  return <Card className="mp-category-panel"><CardHeader title="Market Categories" subtitle="Market cap, volume, and 24h movement" icon={<Layers3 />} action={<SectionLink href="/markets?tab=categories">All categories</SectionLink>} />{rows.length ? <div className="mp-category-list" role="region" aria-label="Market categories" tabIndex={0}>{rows.map((item, index) => <Link key={item.id} href={`/markets?tab=categories&category=${encodeURIComponent(item.id)}`} className="mp-category-row" title={item.name}><span className="mp-rank-number">{String(index + 1).padStart(2, "0")}</span><span className="mp-category-main"><span className="mp-category-title">{item.name}</span><span className="mp-category-bar"><span style={{ width: `${Math.max(0, Math.min(100, (item.market_cap ?? 0) / peak * 100))}%` }} /></span></span><span className="mp-category-cap">{compact(item.market_cap)}<small>Market cap</small></span><span className="mp-category-change">{item.market_cap_change_24h === null ? <span className="text-muted">—</span> : <PriceChangeIndicator value={item.market_cap_change_24h} />}</span></Link>)}</div> : <Empty />}</Card>;
}
function Exchanges({ rows }: { rows: ExchangeListItem[] }) {
  return <Card className="mp-exchange-panel h-full overflow-hidden"><CardHeader title="Spot venues" subtitle="CoinGecko exchange list · reported BTC volume" icon={<Building2 />} action={<SectionLink href="/exchanges">All exchanges</SectionLink>} />{rows.length ? <div className="mp-exchange-table-wrap" role="region" aria-label="Spot exchange table" tabIndex={0}><table className="mp-exchange-table"><thead><tr><th scope="col">Exchange</th><th scope="col">Trust</th><th scope="col">Rank</th><th scope="col">24h volume</th></tr></thead><tbody>{rows.map((item) => <tr key={item.id}><td><Link href={`/exchanges/${item.id}`} className="mp-exchange-identity">{item.image ? <Image src={item.image} alt="" width={28} height={28} unoptimized className="size-7 rounded-md" /> : <span className="size-7 rounded-md bg-soft" />}<span><strong>{item.name}</strong><small>{item.country ?? "Country unavailable"}</small></span></Link></td><td>{item.trust_score ?? "—"}</td><td>{item.trust_score_rank ?? "—"}</td><td>{item.trade_volume_24h_btc == null ? "—" : `${formatNumber(item.trade_volume_24h_btc)} BTC`}</td></tr>)}</tbody></table></div> : <Empty />}</Card>;
}
function Derivatives({ snapshot }: { snapshot: { tickers: DerivativeTicker[]; tracking: DerivativesTrackingOptions } | null }) {
  if (!snapshot) return <Card><CardHeader title="Derivatives" subtitle="Tracked CoinGecko contract universe" icon={<ChartNoAxesCombined />} action={<SectionLink href="/markets/derivatives">Explore derivatives</SectionLink>} /><Empty label="Tracked derivatives data is unavailable." /></Card>;
  const { tickers, tracking } = snapshot;
  const reportedOpenInterest = tickers.flatMap((item) => item.open_interest === null ? [] : [item.open_interest]);
  const reportedVolumes = tickers.flatMap((item) => item.volume_24h === null ? [] : [item.volume_24h]);
  const openInterest = reportedOpenInterest.length ? reportedOpenInterest.reduce((total, value) => total + value, 0) : null;
  const volume = reportedVolumes.length ? reportedVolumes.reduce((total, value) => total + value, 0) : null;
  const perpetuals = tickers.filter((item) => item.contract_type === "perpetual").length;
  const futures = tickers.filter((item) => item.contract_type === "futures").length;
  const exchanges = tracking.rankedExchanges.slice(0, 5);
  const leaders = tickers.slice(0, 5);
  return <Card><CardHeader title="Derivatives Snapshot" subtitle={`Loaded contracts across ${tracking.trackedExchangeIds.length} tracked exchanges · USD contract metrics`} icon={<ChartNoAxesCombined />} action={<SectionLink href="/markets/derivatives">Explore derivatives</SectionLink>} /><div className="grid grid-cols-2 gap-3 p-5 lg:grid-cols-4"><div className="rounded-xl bg-soft/70 p-3"><div className="text-[10px] text-muted">Reported open interest (USD)</div><div className="mt-1 text-base font-semibold tabular-nums text-ink">{compact(openInterest)}</div><div className="text-[10px] text-muted">{reportedOpenInterest.length} of {tickers.length} rows</div></div><div className="rounded-xl bg-soft/70 p-3"><div className="text-[10px] text-muted">Reported 24h volume (USD)</div><div className="mt-1 text-base font-semibold tabular-nums text-ink">{compact(volume)}</div><div className="text-[10px] text-muted">{reportedVolumes.length} of {tickers.length} rows</div></div><div className="rounded-xl bg-soft/70 p-3"><div className="text-[10px] text-muted">Perpetual contracts</div><div className="mt-1 text-base font-semibold tabular-nums text-ink">{perpetuals.toLocaleString()}</div></div><div className="rounded-xl bg-soft/70 p-3"><div className="text-[10px] text-muted">Futures contracts</div><div className="mt-1 text-base font-semibold tabular-nums text-ink">{futures.toLocaleString()}</div></div></div><div className="grid gap-4 px-5 pb-5 md:grid-cols-2"><div><div className="mb-2 text-xs font-semibold text-ink">Leading tracked venues <span className="font-normal text-muted">(BTC)</span></div>{exchanges.slice(0, 4).map((item) => <Link key={item.id} href={`/derivatives/exchanges/${item.id}`} className="flex justify-between border-t border-line py-2 text-xs hover:text-primary"><span>{item.name}</span><span className="tabular-nums text-muted">OI {String(item.open_interest_btc ?? "—")} BTC · vol {String(item.trade_volume_24h_btc ?? "—")} BTC</span></Link>)}</div><div><div className="mb-2 text-xs font-semibold text-ink">Top loaded contracts <span className="font-normal text-muted">(USD)</span></div>{leaders.map((item, i) => <div key={`${item.exchange_id}-${item.symbol}-${i}`} className="flex justify-between gap-2 border-t border-line py-2 text-xs"><span className="truncate">{item.symbol} · {item.market}</span><span className="shrink-0 tabular-nums text-muted">OI {item.open_interest == null ? "—" : usdCompact(item.open_interest)}</span></div>)}</div></div></Card>;
}
function DeFi({ snapshot }: { snapshot: { stats: GlobalDefiData | null; networks: OnchainNetwork[]; pools: OnchainPool[]; errors: { stats: string | null; networks: string | null; pools: string | null } } | null }) {
  if (!snapshot) return <Card><CardHeader title="DeFi & On-chain" subtitle="Global DeFi data and trending pools" icon={<Boxes />} action={<SectionLink href="/defi">Explore DeFi</SectionLink>} /><Empty label="DeFi data is unavailable." /></Card>;
  const { stats, networks, pools, errors } = snapshot;
  return <Card className="mp-defi-panel"><CardHeader title="DeFi & On-chain" subtitle="DeFi market cap is market capitalization, not TVL" icon={<Boxes />} action={<SectionLink href="/defi">Explore DeFi</SectionLink>} /><div className="mp-defi-metrics">{[["DeFi Market Cap", compact(stats?.defiMarketCap)], ["24h Volume", compact(stats?.tradingVolume24h)], ["DeFi Dominance", pct(stats?.defiDominance)], ["DeFi / ETH Ratio", stats?.defiToEthRatio == null ? "—" : stats.defiToEthRatio.toFixed(3)], ["Leading DeFi Asset", stats?.topCoinName ?? "—"]].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><SectionError message={errors.stats} /><div className="mp-defi-details"><div><div className="mp-subsection-heading"><h3>Trending pools</h3><SectionLink href="/defi/pools">All pools</SectionLink></div><SectionError message={errors.pools} />{pools.slice(0, 5).map((pool) => <Link key={`${pool.networkId}-${pool.address}`} href={`/defi/pools/${encodeURIComponent(`${pool.networkId}__${pool.address}`)}`} className="mp-pool-row"><span className="min-w-0 flex-1 truncate font-medium">{pool.name}</span><span className="text-muted">{pool.networkName ?? pool.networkId} · {pool.dexName ?? "DEX"}</span><strong>{compact(pool.volume24h)}</strong></Link>)}{!pools.length && !errors.pools && <Empty label="No trending pool data." />}</div><div><div className="mp-subsection-heading"><h3>Supported networks</h3><span>{networks.length} from CoinGecko</span></div><SectionError message={errors.networks} /><div className="mp-network-list">{networks.slice(0, 16).map((network) => <Link key={network.id} href={`/defi/pools?network=${encodeURIComponent(network.id)}`}>{network.name}</Link>)}</div></div></div></Card>;
}
function Nfts({ rows }: { rows: TrendingNftItem[] }) {
  return <Card className="mp-nft-panel"><CardHeader title="Trending NFT Collections" subtitle="CoinGecko search trend ranking" icon={<Sparkles />} action={<SectionLink href="/nfts">Explore all</SectionLink>} />{rows.length ? <ol className="mp-nft-list">{rows.map((item, index) => <li key={item.id}><Link href={`/nfts/${encodeURIComponent(item.id)}`}><span className="mp-rank-number">{String(index + 1).padStart(2, "0")}</span>{item.thumb ? <Image src={item.thumb} alt="" width={42} height={42} unoptimized className="size-10 rounded-md object-cover" /> : <span className="flex size-10 items-center justify-center rounded-md bg-soft text-muted">NFT</span>}<span className="min-w-0 flex-1"><strong>{item.name}</strong><span>Floor {item.data?.floor_price ?? "—"} {item.native_currency_symbol ?? ""}</span></span><span className="mp-nft-volume">{item.data?.h24_volume ?? "—"}<small>24h volume</small></span></Link></li>)}</ol> : <Empty label="Trending NFT collection data is unavailable." />}</Card>;
}
function Rwas({ rows }: { rows: RwaMarketItem[] }) {
  return <Card className="mp-rwa-panel"><CardHeader title="Real World Assets" subtitle="Tokenized-market prices and values" icon={<Landmark />} action={<SectionLink href="/rwa">Explore all</SectionLink>} />{rows.length ? <div className="mp-rwa-table-wrap" role="region" aria-label="Real-world asset table" tabIndex={0}><table className="mp-rwa-table min-w-[620px]"><thead><tr><th scope="col">Asset</th><th scope="col">Type</th><th scope="col">Tokenized price</th><th scope="col">24h</th><th scope="col">Tokenized mcap</th><th scope="col">Tokenized volume</th></tr></thead><tbody>{rows.map((item) => <tr key={item.id}><td><AssetCell name={item.name} symbol={item.symbol} image={item.image} href={`/rwa/${encodeURIComponent(item.id)}`} /></td><td><TypeBadge type={item.asset_type} /></td><td className="text-right font-semibold">{price(item.tokenized_market_data?.current_price ?? null)}</td><td className="text-right"><ChangeCell value={item.tokenized_market_data?.price_change_percentage_24h_in_currency} /></td><td className="text-right">{compact(item.tokenized_market_data?.market_cap)}</td><td className="text-right">{item.tokenized_market_data?.total_volume == null || item.tokenized_market_data.total_volume === 0 ? "N/A" : compact(item.tokenized_market_data.total_volume)}</td></tr>)}</tbody></table></div> : <Empty label="Tokenized RWA market data is unavailable." />}</Card>;
}

export function OverviewDashboard({ data }: { data: OverviewDashboardData }) {
  const g = data.global.data;
  const metrics = [
    { label: "Total market cap", value: compact(g?.totalMarketCapUsd), change: g?.marketCapChangePercentage24h },
    { label: "24h trading volume", value: compact(g?.totalVolumeUsd) },
    { label: "Bitcoin dominance", value: g?.btcDominance == null ? "—" : `${g.btcDominance.toFixed(2)}%` },
    { label: "Ethereum dominance", value: g?.ethDominance == null ? "—" : `${g.ethDominance.toFixed(2)}%` },
    { label: "Active cryptocurrencies", value: g?.activeCryptocurrencies == null ? "—" : g.activeCryptocurrencies.toLocaleString() },
    { label: "Active markets", value: g?.markets == null ? "—" : g.markets.toLocaleString() },
  ];
  return <div className="mp-overview space-y-7 pb-3">
    {data.sectionErrors.global && <SectionError message={data.sectionErrors.global} />}
    <OverviewSectionNav />
    <MarketTape metrics={metrics} />
    <section id="market-chart" aria-label="Bitcoin market chart and composition" className="mp-chart-desk scroll-mt-24"><Card className="mp-primary-chart"><CardHeader title="Bitcoin · USD" subtitle="Historical price · CoinGecko market chart" icon={<Bitcoin />} /><SectionError message={data.sectionErrors.marketChart} />{data.marketChart.length ? <div className="mp-chart-body"><BitcoinPriceChart points={data.marketChart} /><p className="mp-chart-note">Price history only. It does not represent global market capitalization.</p></div> : !data.sectionErrors.marketChart && <Empty label="Bitcoin price history is unavailable." />}</Card><Card className="mp-composition-panel"><CardHeader title="Market composition" subtitle="Share of total crypto market cap" icon={<PieChart />} /><Composition btc={g?.btcDominance ?? null} eth={g?.ethDominance ?? null} /><div className="mp-composition-source">Source: CoinGecko Global data</div></Card></section>
    <section className="mp-featured-section"><div className="mp-section-heading"><div><h2>Market leaders</h2><p>Selected large-cap assets · prices in USD</p></div><SectionLink href="/markets">All markets</SectionLink></div><Featured coins={data.featuredCoins} />{data.sectionErrors.markets && <SectionError message={data.sectionErrors.markets} />}</section>
    <section id="top-assets" aria-label="Top cryptocurrencies" className="scroll-mt-24"><Card className="mp-market-table-panel overflow-hidden"><CardHeader title="Top cryptocurrencies" subtitle={`Market-cap ranking · ${data.markets.data?.length ?? 0} rows loaded from CoinGecko`} icon={<Coins />} action={<SectionLink href="/markets">Full market table</SectionLink>} /><SectionError message={data.sectionErrors.markets} /><MarketTable coins={data.topCoins} /></Card></section>
    <section id="market-movers" aria-label="Market movers" className="mp-movers-grid scroll-mt-24"><CoinRanking title="Trending" rows={data.trendingCoins} icon={Sparkles} error={data.sectionErrors.trending} /><Movers title="Top gainers" rows={data.gainers} positive /><Movers title="Top losers" rows={data.losers} positive={false} /></section>
    <p className="mp-data-footnote">Gainers and losers rank the loaded market-cap page ({data.moverSourceCount} assets) with a $50,000 minimum reported 24h volume.</p>
    <section id="categories" aria-label="Market categories" className="scroll-mt-24"><Categories rows={data.categories} />{data.sectionErrors.categories && <SectionError message={data.sectionErrors.categories} />}</section>
    <section id="venues" aria-label="Exchanges and derivatives" className="mp-venue-grid scroll-mt-24"><Exchanges rows={data.exchanges} /><Card className="mp-derivatives-panel"><CardHeader title="Derivatives snapshot" subtitle="Loaded tracked-contract universe" icon={<ChartNoAxesCombined />} action={<SectionLink href="/markets/derivatives">Explore derivatives</SectionLink>} /><SectionError message={data.sectionErrors.derivatives} /><Derivatives snapshot={data.derivatives} /></Card></section>
    <section id="defi" aria-label="Decentralized finance" className="scroll-mt-24"><SectionError message={data.sectionErrors.defi} /><DeFi snapshot={data.defi} /></section>
    <section className="mp-broad-assets-grid"><div id="nfts" aria-label="NFT market data" className="scroll-mt-24"><SectionError message={data.sectionErrors.trending} /><Nfts rows={data.trendingNfts} /></div><div id="rwa" aria-label="Real-world asset markets" className="scroll-mt-24"><SectionError message={data.sectionErrors.rwa} /><Rwas rows={data.rwaAssets} /></div></section>
    <footer className="mp-market-data-footer"><span>Figures are CoinGecko market data or summaries calculated from loaded results. Fetch time is application request time; provider timestamps may differ.</span><a href="https://www.coingecko.com/" target="_blank" rel="noreferrer">Market data powered by CoinGecko <ExternalLink className="size-3" /></a></footer>
  </div>;
}
