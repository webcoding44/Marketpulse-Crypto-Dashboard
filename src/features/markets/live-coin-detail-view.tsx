import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BarChart3, Coins, ExternalLink, Layers3, Wallet } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { PriceChangeIndicator } from "@/components/shared/price-change-indicator";
import { formatNumber, formatPrice, usdCompact } from "@/lib/utils";
import type { CoinMarketData } from "@/lib/coingecko/market-types";

function checkedAtLabel(value: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date(value)) + " UTC";
}

function valueOrDash(value: number | null, format: (n: number) => string) {
  return value === null ? "—" : format(value);
}

export function LiveCoinDetailView({ coin, checkedAt }: { coin: CoinMarketData; checkedAt: string }) {
  const changes = [
    ["1 hour", coin.price_change_percentage_1h_in_currency],
    ["24 hours", coin.price_change_percentage_24h_in_currency],
    ["7 days", coin.price_change_percentage_7d_in_currency],
    ["30 days", coin.price_change_percentage_30d_in_currency],
  ] as const;
  const stats = [
    { label: "Market capitalization", value: valueOrDash(coin.market_cap, usdCompact), icon: BarChart3 },
    { label: "24h trading volume", value: valueOrDash(coin.total_volume, usdCompact), icon: Layers3 },
    { label: "Circulating supply", value: valueOrDash(coin.circulating_supply, (n) => `${formatNumber(n)} ${coin.symbol.toUpperCase()}`), icon: Coins },
    { label: "Maximum supply", value: valueOrDash(coin.max_supply, (n) => `${formatNumber(n)} ${coin.symbol.toUpperCase()}`), icon: Wallet },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        leading={coin.image ? <Image src={coin.image} alt="" width={48} height={48} unoptimized className="size-12 rounded-full" /> : <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary">{coin.symbol.slice(0, 3).toUpperCase()}</span>}
        title={<span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">{coin.name}<span className="text-base font-medium uppercase text-muted">{coin.symbol}</span></span>}
        description={coin.market_cap_rank ? `Ranked #${coin.market_cap_rank} by market capitalization` : "CoinGecko market data"}
        badge={<StatusBadge tone="primary">CoinGecko</StatusBadge>}
        actions={<Link href="/markets" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line bg-card px-3 text-sm font-medium text-ink hover:bg-soft"><ArrowLeft aria-hidden="true" className="size-4" />All markets</Link>}
      />

      <section aria-label={`${coin.name} current market data`} className="grid gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader title={`${coin.symbol.toUpperCase()} price`} subtitle="USD · CoinGecko aggregated market data" />
          <div className="p-5 pt-2">
            <p className="text-3xl font-semibold tracking-tight text-ink tabular-nums">{valueOrDash(coin.current_price, formatPrice)}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted">
              <span>24h change</span>
              {coin.price_change_percentage_24h_in_currency === null ? <span>Unavailable</span> : <PriceChangeIndicator value={coin.price_change_percentage_24h_in_currency} />}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 sm:grid-cols-4">
              {changes.map(([period, value]) => <div key={period} className="min-w-0"><p className="text-xs text-muted">{period}</p><p className="mt-1 text-sm font-semibold tabular-nums text-ink">{value === null ? "—" : <PriceChangeIndicator value={value} />}</p></div>)}
            </div>
          </div>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader title="24h trading range" subtitle="High and low reported by CoinGecko" />
          <div className="grid grid-cols-2 gap-4 p-5 pt-2">
            <div><p className="text-xs text-muted">24h high</p><p className="mt-1 text-lg font-semibold tabular-nums text-ink">{valueOrDash(coin.high_24h, formatPrice)}</p></div>
            <div><p className="text-xs text-muted">24h low</p><p className="mt-1 text-lg font-semibold tabular-nums text-ink">{valueOrDash(coin.low_24h, formatPrice)}</p></div>
          </div>
        </Card>
      </section>

      <section aria-label="Market statistics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => <Card key={label} className="p-4"><div className="flex items-center justify-between gap-2"><p className="text-xs font-medium text-muted">{label}</p><Icon aria-hidden="true" className="size-4 shrink-0 text-primary" /></div><p className="mt-3 break-words text-lg font-semibold tabular-nums text-ink">{value}</p></Card>)}
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted">
        <p>CoinGecko response checked {checkedAtLabel(checkedAt)}{coin.last_updated ? ` · price updated ${checkedAtLabel(coin.last_updated)}` : ""}.</p>
        <a href="https://www.coingecko.com/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-primary">Source: CoinGecko <ExternalLink aria-hidden="true" className="size-3" /></a>
      </footer>
    </div>
  );
}

export function CoinDetailUnavailable({ message }: { message: string }) {
  return <Card className="p-6 sm:p-8"><PageHeader title="Market data unavailable" description={message} actions={<Link href="/markets" className="inline-flex min-h-10 items-center rounded-lg border border-line px-3 text-sm font-medium text-ink hover:bg-soft">Return to markets</Link>} /><p className="mt-5 text-xs text-muted">CoinGecko market data powers this page. Try again later if the service or API rate limit is temporarily unavailable.</p></Card>;
}
