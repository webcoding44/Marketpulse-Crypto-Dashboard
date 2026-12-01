import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { MarketCoinTable } from "@/features/markets/market-coin-table";
import { MarketTabs, GainerLoserTabs } from "@/features/markets/market-tabs";
import type { CoinMarketData, MarketMover, MarketMoversResult, MoverDuration, TrendingCoin } from "@/lib/coingecko/market-types";

function formatCheckedAt(value: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date(value)) + " UTC";
}

function Pager({ page, perPage, hasMore, tab }: { page: number; perPage: number; hasMore: boolean; tab: string }) {
  const url = (target: number) => `${tab === "all" ? "/markets" : `/markets?tab=${tab}`}${target > 1 || perPage !== 15 ? `${tab === "all" ? "?" : "&"}page=${target}&perPage=${perPage}` : ""}`;
  return <div className="flex items-center justify-between border-t border-line px-5 py-3 text-[13px]"><span className="text-muted">Page {page} · {perPage} per page</span><div className="flex gap-2">{page > 1 && <Link className="rounded-lg border border-line px-3 py-1.5 text-ink hover:bg-soft" href={url(page - 1)}>Previous</Link>}{hasMore && <Link className="rounded-lg border border-line px-3 py-1.5 text-ink hover:bg-soft" href={url(page + 1)}>Next</Link>}</div></div>;
}

function UpdateTime({ value }: { value: string }) {
  return <p className="text-xs text-muted">CoinGecko response time {formatCheckedAt(value)} <span className="mx-1">·</span> Prices are USD. This is separate from the last-traded time.</p>;
}

export function LiveCoinMarketsView({ coins, page, perPage, checkedAt }: { coins: CoinMarketData[]; page: number; perPage: number; checkedAt: string }) {
  return <div className="space-y-4"><MarketTabs active="all" /><PageHeader title="All Cryptocurrencies" description="CoinGecko market data, ranked by market capitalization." /><UpdateTime value={checkedAt} /><MarketCoinTable coins={coins} showAllPeriods emptyTitle="No market data returned" emptyDescription="CoinGecko did not return cryptocurrency rows for this page." footer={<Pager page={page} perPage={perPage} hasMore={coins.length === perPage} tab="all" />} /></div>;
}

export function LiveTrendingView({ trending, checkedAt }: { trending: TrendingCoin[]; checkedAt: string }) {
  const coins = trending.map(({ item, market, position }) => ({
    ...(market ?? {
      id: item.id,
      name: item.name,
      symbol: item.symbol,
      image: item.large ?? item.small ?? item.thumb,
      market_cap_rank: item.market_cap_rank,
      current_price: item.data?.price ?? null,
      price_change_percentage_1h_in_currency: null,
      price_change_percentage_24h_in_currency: item.data?.price_change_percentage_24h?.usd ?? null,
      price_change_percentage_7d_in_currency: null,
      price_change_percentage_14d_in_currency: null,
      price_change_percentage_30d_in_currency: null,
      market_cap: null,
      total_volume: null,
      high_24h: null,
      low_24h: null,
      circulating_supply: null,
      max_supply: null,
      sparkline_in_7d: null,
      last_updated: null,
      displayMarketCap: item.data?.market_cap,
      displayVolume: item.data?.total_volume,
    }),
    displayRank: position + 1,
    image: market?.image ?? item.large ?? item.small ?? item.thumb,
  }));
  return <div className="space-y-4"><MarketTabs active="trending" /><PageHeader title="Trending Coins" description="Coins ranked by CoinGecko search popularity. A high position reflects attention, not positive price performance." /><UpdateTime value={checkedAt} /><MarketCoinTable coins={coins} rankLabel="Trend" emptyTitle="No trending assets returned" emptyDescription="CoinGecko did not return trending cryptocurrency entries for this request." /><p className="text-xs text-muted">Showing {coins.length} trending assets from CoinGecko. The provider’s ranking order is preserved.</p></div>;
}

const durations: { id: MoverDuration; label: string }[] = [{ id: "1h", label: "1 hour" }, { id: "24h", label: "24 hours" }, { id: "7d", label: "7 days" }, { id: "14d", label: "14 days" }, { id: "30d", label: "30 days" }];

function moversAsCoins(movers: MarketMover[]): CoinMarketData[] {
  return movers.map((mover, index) => ({
    id: mover.id, name: mover.name, symbol: mover.symbol, image: mover.image, market_cap_rank: mover.market_cap_rank,
    current_price: mover.price, price_change_percentage_1h_in_currency: null,
    price_change_percentage_24h_in_currency: mover.change, price_change_percentage_7d_in_currency: null,
    price_change_percentage_14d_in_currency: null,
    price_change_percentage_30d_in_currency: null, market_cap: null, total_volume: mover.volume_24h, high_24h: null,
    low_24h: null, circulating_supply: null, max_supply: null, sparkline_in_7d: null, last_updated: null, displayRank: index + 1,
  }));
}

export function LiveMoversView({ result, loser = false, checkedAt }: { result: MarketMoversResult; loser?: boolean; checkedAt: string }) {
  const active: "gainers" | "losers" = loser ? "losers" : "gainers";
  const gainers = moversAsCoins(result.top_gainers);
  const losers = moversAsCoins(result.top_losers);
  const tableProps = { period: "24h" as const, changeLabel: result.duration, rankLabel: "Rank", showTrend: false, showMarketCap: false, minWidth: loser ? 860 : 640 };
  return <div className="space-y-4">
    <MarketTabs active="gainers" />
    <GainerLoserTabs active={active} duration={result.duration} />
    <PageHeader title={loser ? "Top Losers" : "Gainers & Losers"} description={`CoinGecko market changes across the selected ${result.duration} timeframe; minimum 24h volume $50,000.`} />
    <div role="group" aria-label="Market movement timeframe" className="flex flex-wrap items-center gap-2">{durations.map(({ id, label }) => <Link key={id} href={`/markets?tab=${active}&duration=${id}`} aria-current={result.duration === id ? "page" : undefined} className={`inline-flex min-h-10 items-center rounded-lg border px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${result.duration === id ? "border-primary/30 bg-primary-soft text-primary" : "border-line text-muted hover:border-border-default hover:bg-soft hover:text-ink"}`}>{label}</Link>)}</div>
    {result.fallbackMessage && <p className="rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-sm leading-5 text-ink">{result.fallbackMessage}</p>}
    <UpdateTime value={checkedAt} />
    {loser ? <MarketCoinTable title="Top Losers" coins={losers} {...tableProps} emptyTitle="No qualifying losers returned" emptyDescription="CoinGecko did not return any qualifying assets for this timeframe." footer={result.source === "market-page-fallback" ? <p className="px-5 py-3 text-xs text-muted">Rankings calculated from {result.datasetCount ?? 0} loaded market entries; more coins may exist outside this dataset.</p> : undefined} /> : <section aria-label="Top gainers and top losers" className="grid min-w-0 grid-cols-1 gap-4 2xl:grid-cols-2">
      <MarketCoinTable title="Top Gainers" coins={gainers} {...tableProps} emptyTitle="No qualifying gainers returned" emptyDescription="CoinGecko did not return any qualifying assets for this timeframe." />
      <MarketCoinTable title="Top Losers" coins={losers} {...tableProps} emptyTitle="No qualifying losers returned" emptyDescription="CoinGecko did not return any qualifying assets for this timeframe." />
    </section>}
  </div>;
}
