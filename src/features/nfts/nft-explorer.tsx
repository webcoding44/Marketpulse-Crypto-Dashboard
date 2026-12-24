"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, ExternalLink, Flame, Image as ImageIcon, Layers3, RefreshCw, Search, Trophy } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { PriceChangeIndicator } from "@/components/shared/price-change-indicator";
import { NftImage } from "@/features/nfts/nft-image";
import type { NftCollectionDetail, NftCollectionListItem, NftListOrder, NftTopCollection, TrendingNftItem } from "@/lib/coingecko/nft-types";
import { formatNumber, usdCompact } from "@/lib/utils";

const TABS = [["overview", "Overview", "/nfts"], ["collections", "Collections", "/nfts/collections"], ["trending", "Trending", "/nfts/trending"], ["top", "Top Collections", "/nfts/top"]] as const;
const SORT_OPTIONS: { value: NftListOrder; label: string }[] = [
  { value: "market_cap_usd_desc", label: "Market Cap: Highest First" },
  { value: "market_cap_usd_asc", label: "Market Cap: Lowest First" },
  { value: "h24_volume_usd_desc", label: "24h Volume: Highest First" },
  { value: "h24_volume_usd_asc", label: "24h Volume: Lowest First" },
  { value: "h24_volume_native_desc", label: "24h Volume (Native): Highest First" },
  { value: "h24_volume_native_asc", label: "24h Volume (Native): Lowest First" },
  { value: "floor_price_native_desc", label: "Floor Price: Highest First" },
  { value: "floor_price_native_asc", label: "Floor Price: Lowest First" },
  { value: "market_cap_native_desc", label: "Market Cap (Native): Highest First" },
  { value: "market_cap_native_asc", label: "Market Cap (Native): Lowest First" },
];
const TOP_SORT_OPTIONS = SORT_OPTIONS.filter(({ value }) => ["market_cap_usd_desc", "market_cap_usd_asc", "h24_volume_usd_desc", "h24_volume_usd_asc", "floor_price_native_desc", "floor_price_native_asc"].includes(value));

export function NftTabs({ active }: { active: typeof TABS[number][0] }) {
  return <nav aria-label="NFT Explorer" className={active === "overview" ? "market-view-tabs no-scrollbar -mx-4 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0" : "no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"}><div className={active === "overview" ? "mp-market-tabs flex w-max items-center gap-1" : "flex w-max items-center gap-1 rounded-xl border border-line bg-card p-1 shadow-card"}>{TABS.map(([id, label, href]) => <Link key={id} href={href} aria-current={active === id ? "page" : undefined} className={active === "overview" ? `mp-market-tab inline-flex min-h-11 items-center whitespace-nowrap border-b-2 border-transparent px-3 text-[13px] font-medium transition-colors duration-200 ${active === id ? "text-primary" : "text-muted hover:text-ink"}` : `rounded-lg px-3 py-1.5 text-[13px] font-medium ${active === id ? "bg-primary text-inverse" : "text-muted hover:bg-soft hover:text-ink"}`}>{label}</Link>)}</div></nav>;
}

function Attribution() {
  return <p className="text-xs text-muted">NFT data provided by <a href="https://www.coingecko.com/" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">CoinGecko</a>.</p>;
}

export function NftErrorView({ message, retryHref }: { message: string; retryHref: string }) {
  return <Card className="p-6"><EmptyState icon={<ImageIcon />} title="NFT data is unavailable" description={message} action={<Link href={retryHref} className="inline-flex h-9 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-inverse"><RefreshCw className="size-4" />Retry</Link>} /></Card>;
}

function formatNative(value?: number | null, symbol?: string | null) {
  if (value == null || !Number.isFinite(value)) return "—";
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 8 }).format(value)} ${symbol?.toUpperCase() ?? ""}`.trim();
}

function displayOrDash(value?: string | number | null) {
  return value == null || value === "" ? "—" : String(value);
}

function safeExternalUrl(value?: string | null) {
  if (!value) return undefined;
  try { const url = new URL(value); return url.protocol === "https:" ? url.toString() : undefined; } catch { return undefined; }
}

function plainText(html?: string | null) {
  if (!html) return "Collection description is not available.";
  return html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;/gi, "'").replace(/\s+/g, " ").trim();
}

function TrendingCard({ item, index, overview = false }: { item: TrendingNftItem; index: number; overview?: boolean }) {
  const floorChange = item.floor_price_24h_percentage_change;
  return <Link href={`/nfts/${encodeURIComponent(item.id)}`} className="group block"><Card className={overview ? "overflow-hidden transition-[border-color,box-shadow,transform] duration-200 group-hover:-translate-y-0.5 group-hover:shadow-pop" : "overflow-hidden transition-all group-hover:-translate-y-0.5 group-hover:shadow-pop"}>
    <div className="relative aspect-[5/3] overflow-hidden bg-soft"><NftImage src={item.thumb} name={item.name} className={overview ? "size-full transition-opacity duration-200 group-hover:opacity-95" : "size-full transition-transform duration-300 group-hover:scale-105"} /><span className={overview ? "absolute left-3 top-3 rounded-lg border border-line bg-card/95 px-2.5 py-1 text-xs font-semibold tabular-nums text-primary" : "absolute left-3 top-3 rounded-lg border border-line bg-card/95 px-2.5 py-1 text-xs font-semibold text-ink"}>Trending #{index + 1}</span></div>
    <div className="space-y-3 p-4"><div className="min-w-0"><h3 title={overview ? item.name : undefined} className="truncate text-sm font-semibold text-ink">{item.name}</h3><p className="mt-0.5 text-xs uppercase text-muted">{displayOrDash(item.symbol)}</p></div>
      <div className={`${overview ? "nft-trending-metrics " : ""}grid grid-cols-2 gap-3 text-xs`}><div className="text-muted">Floor Price<div className={overview ? "mt-1 font-semibold tabular-nums text-ink" : "mt-1 font-semibold text-ink"}>{item.data?.floor_price ?? formatNative(item.floor_price_in_native_currency, item.native_currency_symbol)}</div></div><div className="text-right text-muted">24h Volume<div className={overview ? "mt-1 font-semibold tabular-nums text-ink" : "mt-1 font-semibold text-ink"}>{item.data?.h24_volume ?? "—"}</div></div><div className="text-muted">Avg. Sale · 24h<div className={overview ? "mt-1 font-semibold tabular-nums text-ink" : "mt-1 font-semibold text-ink"}>{item.data?.h24_average_sale_price ?? "—"}</div></div><div className={`flex ${overview ? "min-w-0 " : ""}justify-end`}>{item.data?.sparkline ? <TrendingSparkline src={item.data.sparkline} name={item.name} reserveSpace={overview} /> : <span className={`self-end text-muted ${overview ? "inline-flex h-[30px] w-[100px] shrink-0 items-center justify-end" : ""}`}>—</span>}</div></div>
      <div className="flex items-center justify-between border-t border-line pt-3"><span className="text-xs text-muted">Floor change · {item.native_currency_symbol?.toUpperCase() ?? "native"}</span>{floorChange == null ? <span className="text-xs text-muted">—</span> : <PriceChangeIndicator value={floorChange} />}</div>
    </div>
  </Card></Link>;
}

function TrendingSparkline({ src, name, reserveSpace = false }: { src: string; name: string; reserveSpace?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span className={reserveSpace ? "flex h-[30px] w-[100px] shrink-0 items-center justify-end text-muted" : "self-end text-muted"}>—</span>;
  return <Image src={src} alt={`${name} price sparkline`} width={100} height={30} unoptimized onError={() => setFailed(true)} className="h-[30px] w-[100px] object-contain" />;
}

function MetadataCard({ item }: { item: NftCollectionListItem }) {
  return <Link href={`/nfts/${encodeURIComponent(item.id)}`} className="block"><Card className="flex h-full items-center gap-3 p-4 transition-colors hover:border-primary/30 hover:bg-primary-soft/20"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-soft text-xs font-semibold uppercase text-muted">{item.name.slice(0, 2)}</span><span className="min-w-0"><span className="block truncate text-sm font-semibold text-ink">{item.name}</span><span className="block truncate text-xs text-muted">{item.symbol || "—"} · {item.asset_platform_id || "Platform unavailable"}</span></span><ArrowUpRight className="ml-auto size-4 shrink-0 text-muted" /></Card></Link>;
}

function DetailMetric({ label, value, change }: { label: string; value: string; change?: number | null }) {
  return <Card className="min-w-0 p-4"><div className="text-xs text-muted">{label}</div><div className="mt-1.5 truncate text-base font-semibold tabular-nums text-ink">{value}</div>{change != null && <div className="mt-2"><PriceChangeIndicator value={change} /></div>}</Card>;
}

export function NftOverviewView({ trending, featured, collections }: { trending: TrendingNftItem[]; featured: NftTopCollection[]; collections: NftCollectionListItem[] }) {
  return <div className="nft-overview-page space-y-6"><NftTabs active="overview" /><PageHeader title="NFT Explorer" description="Discover collection metadata, floor prices, and trading activity tracked by CoinGecko." />
    <section className="space-y-3"><div className="nft-overview-section-heading flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-semibold text-ink">Trending NFT collections</h2><p className="text-sm text-muted">CoinGecko’s current trending NFT results, in API order.</p></div><Link href="/nfts/trending" className="text-sm font-semibold text-primary hover:underline">View all trending <span aria-hidden>→</span></Link></div>
      {trending.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{trending.slice(0, 7).map((item, index) => <TrendingCard key={item.id} item={item} index={index} overview />)}</div> : <EmptyState title="No trending NFT collections returned" description="CoinGecko did not include NFT results in this trending response." />}</section>
    <section className="space-y-3"><div className="nft-overview-section-heading"><h2 className="text-lg font-semibold text-ink">Featured collections</h2><p className="text-sm text-muted">Details loaded for a small selection of trending collections.</p></div>
      {featured.length ? <div className="grid grid-cols-1 gap-4 md:grid-cols-3">{featured.map(({ collection, detail }, index) => <FeaturedCard key={collection.id} collection={collection} detail={detail} rank={index + 1} />)}</div> : <EmptyState title="Featured details unavailable" description="No collection detail records were returned." />}</section>
    <section className="space-y-3"><div className="nft-overview-section-heading flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-semibold text-ink">Explore collections</h2><p className="text-sm text-muted">Collection metadata only; market statistics are shown on detail pages.</p></div><Link href="/nfts/collections" className="text-sm font-semibold text-primary hover:underline">Browse collections →</Link></div><div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">{collections.slice(0, 8).map((item) => <MetadataCard key={item.id} item={item} />)}</div></section>
    <div className="nft-cache-note rounded-xl border border-line bg-card px-4 py-3 text-xs text-muted">Trending results are cached for about 10 minutes; NFT collection metadata and details are cached for about 1 hour.</div>
    <div className="nft-quick-links grid gap-4 sm:grid-cols-3"><QuickLink href="/nfts/collections" title="Explore Collections" icon={<Layers3 />} /><QuickLink href="/nfts/trending" title="View Trending" icon={<Flame />} /><QuickLink href="/nfts/top" title="View Top Collections" icon={<Trophy />} /></div><Attribution />
  </div>;
}

function FeaturedCard({ collection, detail, rank }: { collection: NftCollectionListItem; detail: NftCollectionDetail | null; rank: number }) {
  return <Link href={`/nfts/${encodeURIComponent(collection.id)}`}><Card className="h-full overflow-hidden transition-[border-color,box-shadow,transform] duration-200 hover:border-primary/30"><div className="flex items-center gap-3 border-b border-line p-4"><NftImage src={detail?.image?.small} name={collection.name} className="size-12 shrink-0 rounded-xl" /><div className="min-w-0"><span className="text-[10px] font-semibold uppercase tracking-wide text-muted">Featured #{rank}</span><h3 title={collection.name} className="truncate text-sm font-semibold text-ink">{collection.name}</h3></div></div><div className="nft-featured-metrics grid grid-cols-2 gap-3 p-4 text-xs"><div className="text-muted">Floor<div className="mt-1 font-semibold tabular-nums text-ink">{detail?.floor_price ? formatNative(detail.floor_price.native_currency, detail.native_currency_symbol) : "—"}</div></div><div className="text-muted">Market Cap<div className="mt-1 font-semibold tabular-nums text-ink">{detail?.market_cap?.usd == null ? "—" : usdCompact(detail.market_cap.usd)}</div></div><div className="text-muted">24h Volume<div className="mt-1 font-semibold tabular-nums text-ink">{detail?.volume_24h?.usd == null ? "—" : usdCompact(detail.volume_24h.usd)}</div></div><div className="text-muted">Supply<div className="mt-1 font-semibold tabular-nums text-ink">{detail?.total_supply == null ? "—" : formatNumber(detail.total_supply)}</div></div></div></Card></Link>;
}

function QuickLink({ href, title, icon }: { href: string; title: string; icon: React.ReactNode }) {
  return <Link href={href}><Card className="flex items-center gap-3 p-4 text-sm font-medium text-ink hover:border-primary/30 hover:bg-primary-soft/20"><span className="text-primary [&_svg]:size-5">{icon}</span>{title}<ArrowUpRight className="ml-auto size-4 text-muted" /></Card></Link>;
}

export function TrendingNftsView({ items }: { items: TrendingNftItem[] }) {
  return <div className="space-y-6"><NftTabs active="trending" /><PageHeader title="Trending NFT Collections" description="The limited set CoinGecko currently ranks as trending. Order follows CoinGecko’s response." badge={<span className="rounded-lg bg-warning-soft px-2 py-1 text-xs font-medium text-warning">Trending</span>} />
    {items.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{items.map((item, index) => <TrendingCard key={item.id} item={item} index={index} />)}</div> : <Card><EmptyState title="No trending NFTs right now" description="CoinGecko returned no NFT collections in the current trending response." /></Card>}<Attribution />
  </div>;
}

export function NftCollectionsBrowser({ items, page, perPage, order, pageSizeOptions }: { items: NftCollectionListItem[]; page: number; perPage: number; order?: NftListOrder; pageSizeOptions: number[] }) {
  const platforms = [...new Set(items.map((item) => item.asset_platform_id).filter((item): item is string => Boolean(item)))].sort();
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState("all");
  const visibleItems = items.filter((item) => (platform === "all" || item.asset_platform_id === platform) && `${item.name} ${item.symbol ?? ""} ${item.id} ${item.contract_address ?? ""}`.toLowerCase().includes(query.toLowerCase().trim()));
  const values = new URLSearchParams({ page: String(page), per_page: String(perPage) });
  if (order) values.set("order", order);
  const prev = new URLSearchParams(values); prev.set("page", String(Math.max(1, page - 1)));
  const next = new URLSearchParams(values); next.set("page", String(page + 1));
  return <div className="space-y-6"><NftTabs active="collections" /><PageHeader title="NFT Collections" description="Browse collection identifiers and metadata from CoinGecko. This list does not contain market prices." />
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 sm:flex-row sm:items-end"><label className="flex min-w-0 flex-1 flex-col gap-1.5 text-xs text-muted">Search this loaded page<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, symbol, ID, or contract address" className="h-10 rounded-xl border border-line bg-card px-3 text-sm text-ink placeholder:text-muted" /></label><label className="flex flex-col gap-1.5 text-xs text-muted">Platform<select value={platform} onChange={(event) => setPlatform(event.target.value)} className="h-10 rounded-xl border border-line bg-card px-3 text-sm text-ink"><option value="all">All platforms</option>{platforms.map((item) => <option key={item} value={item}>{item}</option>)}</select></label><form action="/nfts/collections" method="get" className="flex items-end gap-2"><input type="hidden" name="page" value="1" /><label className="flex flex-col gap-1.5 text-xs text-muted">Sort<select name="order" defaultValue={order ?? "market_cap_usd_desc"} className="h-10 rounded-xl border border-line bg-card px-3 text-sm text-ink">{SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label><label className="flex flex-col gap-1.5 text-xs text-muted">Rows<select name="per_page" defaultValue={String(perPage)} className="h-10 rounded-xl border border-line bg-card px-3 text-sm text-ink">{pageSizeOptions.map((size) => <option key={size} value={size}>{size}</option>)}</select></label><button className="h-10 rounded-xl bg-primary px-3 text-sm font-medium text-inverse">Apply</button></form></div>
    {!visibleItems.length ? <Card><EmptyState icon={<Search />} title="No collections match these filters" description="Search covers the collection metadata on this page only. Try another term or clear the platform filter." action={(query || platform !== "all") ? <button className="text-sm font-medium text-primary" onClick={() => { setQuery(""); setPlatform("all"); }}>Clear filters</button> : undefined} /></Card> : <Card className="overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead><tr className="bg-soft/70 text-[10px] uppercase tracking-wide text-muted">{["Collection", "Symbol", "Collection ID", "Blockchain / Platform", "Contract Address", ""].map((heading) => <th key={heading} className="px-4 py-3 first:pl-5">{heading}</th>)}</tr></thead><tbody>{visibleItems.map((item) => <CollectionRow key={item.id} item={item} />)}</tbody></table></div><div className="flex items-center justify-between border-t border-line p-4 text-xs text-muted"><span>{visibleItems.length} shown · metadata from page {page}</span><div className="flex gap-2"><Link aria-disabled={page <= 1} className={`inline-flex h-9 items-center gap-1 rounded-xl border border-line px-3 ${page <= 1 ? "pointer-events-none opacity-50" : "hover:bg-soft"}`} href={`/nfts/collections?${prev}`}><ChevronLeft className="size-4" />Previous</Link><Link aria-disabled={items.length < perPage} className={`inline-flex h-9 items-center gap-1 rounded-xl border border-line px-3 ${items.length < perPage ? "pointer-events-none opacity-50" : "hover:bg-soft"}`} href={`/nfts/collections?${next}`}>Next<ChevronRight className="size-4" /></Link></div></div></Card>}
    <Attribution />
  </div>;
}

function CollectionRow({ item }: { item: NftCollectionListItem }) {
  return <tr className="border-b border-line/70 last:border-0 hover:bg-primary-soft/20"><td className="px-4 py-3 pl-5"><Link href={`/nfts/${encodeURIComponent(item.id)}`} className="flex items-center gap-3 font-medium text-ink hover:text-primary"><span className="flex size-9 items-center justify-center rounded-xl bg-soft text-xs font-semibold uppercase text-muted">{item.name.slice(0, 2)}</span>{item.name}</Link></td><td className="px-4 py-3 uppercase text-muted">{item.symbol || "—"}</td><td className="px-4 py-3 font-mono text-xs text-muted">{item.id}</td><td className="px-4 py-3 capitalize text-muted">{item.asset_platform_id || "—"}</td><td className="max-w-56 truncate px-4 py-3 font-mono text-xs text-muted">{item.contract_address || "—"}</td><td className="px-4 py-3 text-right"><Link aria-label={`View ${item.name}`} href={`/nfts/${encodeURIComponent(item.id)}`} className="text-primary hover:underline">Details</Link></td></tr>;
}

export function NftTopView({ items, page, perPage, order }: { items: NftTopCollection[]; page: number; perPage: number; order: NftListOrder }) {
  const next = new URLSearchParams({ page: String(page + 1), per_page: String(perPage), order }).toString();
  const prev = new URLSearchParams({ page: String(Math.max(1, page - 1)), per_page: String(perPage), order }).toString();
  return <div className="space-y-6"><NftTabs active="top" /><PageHeader title="Top NFT Collections" description="Collections ordered by CoinGecko’s NFT list endpoint. Market details are available only where the details endpoint returns them." />
    <form action="/nfts/top" method="get" className="flex flex-wrap items-end gap-3 rounded-2xl border border-line bg-card p-4"><label className="flex flex-col gap-1.5 text-xs text-muted">Order<select name="order" defaultValue={order} className="h-10 rounded-xl border border-line bg-card px-3 text-sm text-ink">{TOP_SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label><label className="flex flex-col gap-1.5 text-xs text-muted">Page size<select name="per_page" defaultValue={String(perPage)} className="h-10 rounded-xl border border-line bg-card px-3 text-sm text-ink">{[10, 20].map((size) => <option key={size} value={size}>{size}</option>)}</select></label><button className="h-10 rounded-xl bg-primary px-4 text-sm font-medium text-inverse">Apply</button></form>
    {items.length ? <Card className="overflow-x-auto"><table className="w-full min-w-[1000px] text-left text-sm"><thead><tr className="bg-soft/70 text-[10px] uppercase tracking-wide text-muted">{["Rank", "Collection", "Floor Price", "Market Cap", "24h Volume", "Floor 24h", "Unique Owners", "Supply"].map((heading) => <th key={heading} className="px-4 py-3 first:pl-5">{heading}</th>)}</tr></thead><tbody>{items.map(({ collection, detail }, index) => <TopRow key={collection.id} collection={collection} detail={detail} rank={(page - 1) * perPage + index + 1} />)}</tbody></table><div className="flex items-center justify-between border-t border-line p-4 text-xs text-muted"><span>Page {page} · Endpoint-sorted results</span><div className="flex gap-2"><Link aria-disabled={page <= 1} className={`rounded-xl border border-line px-3 py-2 ${page <= 1 ? "pointer-events-none opacity-50" : "hover:bg-soft"}`} href={`/nfts/top?${prev}`}>Previous</Link><Link aria-disabled={items.length < perPage} className={`rounded-xl border border-line px-3 py-2 ${items.length < perPage ? "pointer-events-none opacity-50" : "hover:bg-soft"}`} href={`/nfts/top?${next}`}>Next</Link></div></div></Card> : <Card><EmptyState title="No top collections available" description="CoinGecko returned no collections for this page." /></Card>}
    <Attribution />
  </div>;
}

function TopRow({ collection, detail, rank }: { collection: NftCollectionListItem; detail: NftCollectionDetail | null; rank: number }) {
  const floorChange = detail?.floor_price_in_usd_24h_percentage_change;
  return <tr className="border-b border-line/70 last:border-0 hover:bg-primary-soft/20"><td className="px-4 py-3 pl-5 tabular-nums text-muted">{rank}</td><td className="px-4 py-3"><Link href={`/nfts/${encodeURIComponent(collection.id)}`} className="flex items-center gap-3 font-medium text-ink hover:text-primary"><NftImage src={detail?.image?.small} name={collection.name} className="size-9 shrink-0 rounded-lg" /><span><span className="block">{collection.name}</span><span className="text-xs text-muted">{collection.asset_platform_id || "—"} · {collection.symbol || "—"}</span></span></Link></td><td className="px-4 py-3 tabular-nums text-ink">{detail?.floor_price ? formatNative(detail.floor_price.native_currency, detail.native_currency_symbol) : "—"}</td><td className="px-4 py-3 tabular-nums text-ink">{detail?.market_cap?.usd == null ? "—" : usdCompact(detail.market_cap.usd)}</td><td className="px-4 py-3 tabular-nums text-ink">{detail?.volume_24h?.usd == null ? "—" : usdCompact(detail.volume_24h.usd)}</td><td className="px-4 py-3">{floorChange == null ? "—" : <PriceChangeIndicator value={floorChange} />}</td><td className="px-4 py-3 tabular-nums text-ink">{detail?.number_of_unique_addresses == null ? "—" : formatNumber(detail.number_of_unique_addresses)}</td><td className="px-4 py-3 tabular-nums text-ink">{detail?.total_supply == null ? "—" : formatNumber(detail.total_supply)}</td></tr>;
}

export function NftCollectionDetailView({ detail }: { detail: NftCollectionDetail }) {
  const homepage = safeExternalUrl(detail.links?.homepage);
  const twitter = safeExternalUrl(detail.links?.twitter);
  const discord = safeExternalUrl(detail.links?.discord);
  const explorers = (detail.explorers ?? []).filter((item) => safeExternalUrl(item.link));
  const floorChange = detail.floor_price_in_usd_24h_percentage_change;
  const description = plainText(detail.description);
  return <div className="space-y-6"><NftTabs active="collections" />
    <Card className="overflow-hidden"><div className="relative h-36 bg-soft sm:h-52">{detail.banner_image ? <NftImage src={detail.banner_image} name={detail.name} className="size-full opacity-80" /> : <div className="size-full bg-gradient-to-r from-primary/20 via-accent/20 to-soft" />}<div className="absolute inset-0 bg-gradient-to-t from-card/90 to-transparent" /></div><div className="relative -mt-10 flex flex-wrap items-end justify-between gap-4 px-5 pb-5"><div className="flex min-w-0 items-end gap-4"><NftImage src={detail.image?.small_2x ?? detail.image?.small} name={detail.name} className="size-20 shrink-0 rounded-2xl border-4 border-card bg-soft" /><div className="min-w-0 pb-1"><h1 className="truncate text-xl font-semibold text-ink sm:text-2xl">{detail.name}</h1><p className="mt-1 text-xs uppercase text-muted">{detail.symbol || "—"} · {detail.asset_platform_id || "Platform unavailable"} · {detail.contract_address || "Contract unavailable"}</p></div></div><div className="flex flex-wrap gap-2">{[["Website", homepage], ["X", twitter], ["Discord", discord]].filter((item): item is [string, string] => Boolean(item[1])).map(([label, href]) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-card px-3 text-xs font-medium text-ink hover:bg-soft">{label}<ExternalLink className="size-3.5" /></a>)}</div></div></Card>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4"><DetailMetric label="Floor Price" value={detail.floor_price ? `${formatNative(detail.floor_price.native_currency, detail.native_currency_symbol)}${detail.floor_price.usd == null ? "" : ` · ${usdCompact(detail.floor_price.usd)}`}` : "—"} change={floorChange} /><DetailMetric label="Market Cap · USD" value={detail.market_cap?.usd == null ? "—" : usdCompact(detail.market_cap.usd)} /><DetailMetric label="24h Volume · USD" value={detail.volume_24h?.usd == null ? "—" : usdCompact(detail.volume_24h.usd)} /><DetailMetric label="Market Cap Rank" value={detail.market_cap_rank == null ? "—" : `#${detail.market_cap_rank}`} /><DetailMetric label="Unique Owners" value={detail.number_of_unique_addresses == null ? "—" : formatNumber(detail.number_of_unique_addresses)} /><DetailMetric label="Total Supply" value={detail.total_supply == null ? "—" : formatNumber(detail.total_supply)} /><DetailMetric label="Sales (24h)" value={detail.one_day_sales == null ? "—" : formatNumber(detail.one_day_sales)} /><DetailMetric label="Average Sale (24h)" value={detail.one_day_average_sale_price == null ? "—" : formatNative(detail.one_day_average_sale_price, detail.native_currency_symbol)} /></div>
    <div className="grid gap-6 xl:grid-cols-3"><Card className="xl:col-span-2"><CardHeader title="Collection information" subtitle="Description converted to safe plain text" /><p className="whitespace-pre-line p-5 text-sm leading-6 text-muted">{description}</p></Card><Card><CardHeader title="Performance" /><dl className="space-y-3 p-5 text-sm">{[["Floor · 7d", detail.floor_price_7d_percentage_change?.usd], ["Floor · 30d", detail.floor_price_30d_percentage_change?.usd], ["Market cap · 24h", detail.market_cap_24h_percentage_change?.usd], ["Volume · 24h", detail.volume_24h_percentage_change?.usd]].map(([label, value]) => <div key={label as string} className="flex items-center justify-between gap-3"><dt className="text-muted">{label}</dt><dd className="tabular-nums text-ink">{typeof value === "number" ? <PriceChangeIndicator value={value} /> : "—"}</dd></div>)}<div className="flex items-center justify-between gap-3"><dt className="text-muted">Native currency</dt><dd className="uppercase text-ink">{detail.native_currency_symbol || detail.native_currency || "—"}</dd></div></dl></Card></div>
    {explorers.length > 0 && <Card><CardHeader title="Blockchain explorers" /><div className="flex flex-wrap gap-2 p-5">{explorers.map((item, index) => <a key={`${item.link}-${index}`} href={safeExternalUrl(item.link)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm text-primary hover:bg-soft">{item.name || "Explorer"}<ExternalLink className="size-4" /></a>)}</div></Card>}
    <Attribution />
  </div>;
}
