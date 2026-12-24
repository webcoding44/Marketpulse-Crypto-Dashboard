import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, Coins, Landmark, Layers3 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { MetricCard } from "@/components/shared/metric-card";
import { SparklinePlaceholder } from "@/components/charts/sparkline-placeholder";
import type { RwaDetail as RwaDetailType } from "@/lib/coingecko/rwa-types";
import { formatPrice, usdCompact } from "@/lib/utils";

function TextValue({ value }: { value: unknown }) {
  if (typeof value === "string" || typeof value === "number") return <>{String(value)}</>;
  return <>—</>;
}

export function RwaDetailUnavailable({ message }: { message: string }) {
  return <Card className="p-6"><div className="flex flex-col items-center py-12 text-center"><AlertTriangle className="mb-4 size-8 text-warning" /><h1 className="text-lg font-semibold text-ink">RWA details are unavailable</h1><p className="mt-2 max-w-lg text-sm text-muted">{message}</p><Link href="/rwa" className="mt-5 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-inverse">Back to RWA markets</Link></div></Card>;
}

export function RwaDetailView({ asset }: { asset: RwaDetailType }) {
  const market = asset.tokenized_market_data;
  const tokens = asset.tokens ?? [];
  const chains = new Set<string>();
  const contracts: { chain: string; address: string }[] = [];
  for (const token of tokens) {
    for (const [chain, address] of Object.entries(token.platforms ?? {})) {
      if (chain) chains.add(chain);
      if (address) contracts.push({ chain, address });
    }
  }
  const perps = asset.perps_market_data ?? {};
  const perpsEntries = Object.entries(perps).filter(([, value]) => typeof value === "string" || typeof value === "number");
  return <div className="space-y-6">
    <PageHeader leading={asset.image ? <Image src={asset.image} alt="" width={48} height={48} className="size-12 rounded-xl" unoptimized /> : <span className="flex size-12 items-center justify-center rounded-xl bg-primary-soft font-bold uppercase text-primary">{asset.symbol.slice(0, 3)}</span>} title={<span className="flex flex-wrap items-center gap-2">{asset.name}<span className="text-base font-medium uppercase text-muted">{asset.symbol}</span></span>} description={`CoinGecko RWA ID: ${asset.id} · ${asset.asset_type}`} />
    <div className="flex gap-3 rounded-2xl border border-warning/30 bg-warning-soft p-4 text-[13px] text-ink"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" /><p>Values represent aggregated tokenized on-chain market data in USD. They do not necessarily represent the traditional underlying asset’s spot price.</p></div>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Tokenized market price" value={market?.current_price == null ? "—" : formatPrice(market.current_price)} icon={<Coins />} />
      <MetricCard label="Aggregated tokenized market cap" value={market?.market_cap == null ? "—" : usdCompact(market.market_cap)} icon={<Landmark />} />
      <MetricCard label="Tokenized volume (24h)" value={market?.total_volume == null ? "—" : usdCompact(market.total_volume)} icon={<Layers3 />} />
      <MetricCard label="24h change" value={market?.price_change_percentage_24h_in_currency == null ? "—" : `${market.price_change_percentage_24h_in_currency > 0 ? "+" : ""}${market.price_change_percentage_24h_in_currency.toFixed(2)}%`} />
    </div>
    <Card><CardHeader title="Seven-day tokenized price" subtitle={market?.last_updated ? `Market data updated ${new Date(market.last_updated).toLocaleString()}` : "Update time unavailable"} />
      <div className="p-5">{market?.sparkline_in_7d?.price && market.sparkline_in_7d.price.length > 1 ? <SparklinePlaceholder data={market.sparkline_in_7d.price} width="100%" height={180} strokeWidth={2.5} /> : <p className="py-10 text-center text-sm text-muted">Seven-day price data is unavailable for this asset.</p>}</div>
    </Card>
    <div className="grid gap-6 xl:grid-cols-2">
      <Card><CardHeader title="Associated tokens" subtitle={`${tokens.length} token records returned by CoinGecko`} />
        {tokens.length ? <div className="divide-y divide-line">{tokens.map((token, index) => <div key={`${token.id ?? token.symbol ?? "token"}-${index}`} className="space-y-2 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><div className="font-medium text-ink">{token.name ?? "Token"}<span className="ml-2 text-xs uppercase text-muted">{token.symbol ?? "—"}</span></div><span className="text-xs text-muted">Issuer: {token.issuer_details?.name ?? "—"}</span></div>
          {Object.entries(token.platforms ?? {}).length > 0 && <div className="space-y-1 text-xs text-muted">{Object.entries(token.platforms ?? {}).map(([chain, address]) => <div key={`${chain}-${address}`} className="break-all"><span className="capitalize">{chain}</span>: <code>{address}</code></div>)}</div>}
        </div>)}</div> : <p className="p-5 text-sm text-muted">CoinGecko returned no associated tokens for this asset.</p>}
      </Card>
      <Card><CardHeader title="Asset details" subtitle="Metadata returned by CoinGecko" />
        <dl className="grid gap-4 p-5 text-sm sm:grid-cols-2"><div><dt className="text-xs text-muted">RWA ID</dt><dd className="mt-1 break-all text-ink">{asset.id}</dd></div><div><dt className="text-xs text-muted">Asset type</dt><dd className="mt-1 capitalize text-ink">{asset.asset_type}</dd></div><div><dt className="text-xs text-muted">Networks</dt><dd className="mt-1 capitalize text-ink">{[...chains].join(", ") || "—"}</dd></div><div><dt className="text-xs text-muted">Last updated</dt><dd className="mt-1 text-ink">{market?.last_updated ? new Date(market.last_updated).toLocaleString() : "—"}</dd></div></dl>
        {contracts.length > 0 && <div className="border-t border-line p-5"><h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">Contract addresses</h3><ul className="space-y-2 text-xs">{contracts.map((entry, index) => <li key={`${entry.chain}-${entry.address}-${index}`} className="break-all text-ink"><span className="capitalize text-muted">{entry.chain}: </span><code>{entry.address}</code></li>)}</ul></div>}
        {perpsEntries.length > 0 && <div className="border-t border-line p-5"><h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">Perpetuals metrics</h3><dl className="grid grid-cols-2 gap-3">{perpsEntries.map(([key, value]) => <div key={key}><dt className="text-xs capitalize text-muted">{key.replaceAll("_", " ")}</dt><dd className="mt-1 text-sm text-ink"><TextValue value={value} /></dd></div>)}</dl></div>}
      </Card>
    </div>
    <p className="text-xs text-muted">Market data provided by <a href="https://www.coingecko.com/" target="_blank" rel="noreferrer" className="text-primary hover:underline">CoinGecko</a>.</p>
  </div>;
}
