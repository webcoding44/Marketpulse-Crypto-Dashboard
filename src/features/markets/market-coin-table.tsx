"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { SearchInput } from "@/components/shared/search-input";
import { CoinLogo } from "@/components/shared/coin-logo";
import { PriceChangeIndicator } from "@/components/shared/price-change-indicator";
import { DataTable, type Column } from "@/components/shared/data-table";
import type { CoinMarketData, MarketChangePeriod } from "@/lib/coingecko/market-types";
import { formatPrice, usdCompact } from "@/lib/utils";

type Row = CoinMarketData & { displayRank?: number; displayMarketCap?: string | null; displayVolume?: string | null };
const changeByPeriod: Record<MarketChangePeriod, keyof CoinMarketData> = {
  "1h": "price_change_percentage_1h_in_currency",
  "24h": "price_change_percentage_24h_in_currency",
  "7d": "price_change_percentage_7d_in_currency",
  "14d": "price_change_percentage_14d_in_currency",
  "30d": "price_change_percentage_30d_in_currency",
  "200d": "price_change_percentage_14d_in_currency",
  "1y": "price_change_percentage_30d_in_currency",
};

function Sparkline({ values }: { values: number[] | null }) {
  if (!values || values.length < 2) return <span className="text-muted">—</span>;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = values.map((value, index) => `${(index / (values.length - 1)) * 100},${30 - ((value - min) / range) * 28}`).join(" ");
  const positive = values[values.length - 1] >= values[0];
  return <svg width="92" height="32" viewBox="0 0 100 32" role="img" aria-label={`7 day price trend ${positive ? "up" : "down"}`}><polyline fill="none" stroke={positive ? "var(--success)" : "var(--danger)"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points={points} /></svg>;
}

interface MarketCoinTableProps {
  coins: Row[];
  period?: MarketChangePeriod;
  showAllPeriods?: boolean;
  rankLabel?: string;
  changeLabel?: string;
  title?: string;
  footer?: ReactNode;
  showTrend?: boolean;
  showMarketCap?: boolean;
  minWidth?: number;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function MarketCoinTable({ coins, period = "24h", showAllPeriods = false, rankLabel = "Rank", changeLabel, title, footer, showTrend = true, showMarketCap = true, minWidth = 860, emptyTitle = "No assets found", emptyDescription = "Try another name or symbol." }: MarketCoinTableProps) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? coins.filter((coin) => coin.name.toLowerCase().includes(needle) || coin.symbol.toLowerCase().includes(needle) || coin.id.toLowerCase().includes(needle)) : coins;
  }, [coins, query]);

  const columns = useMemo<Column<Row>[]>(() => {
    const changes: MarketChangePeriod[] = showAllPeriods ? ["1h", "24h", "7d", "30d"] : [period];
    return [
      { key: "rank", header: rankLabel, align: "right", className: "w-14 tabular-nums text-muted", sort: (coin) => coin.displayRank ?? coin.market_cap_rank ?? Number.MAX_SAFE_INTEGER, render: (coin) => <span className="tabular-nums text-muted">{coin.displayRank ?? coin.market_cap_rank ?? "—"}</span> },
      { key: "name", header: "Asset", sort: (coin) => coin.name, sticky: true, stickyLeft: 56, className: "min-w-[190px]", render: (coin) => <Link href={`/coins/${coin.id}`} className="flex min-w-36 items-center gap-2.5 hover:text-primary"><CoinLogo symbol={coin.symbol.toUpperCase()} color="var(--palette-series-purple)" image={coin.image} size={30} /><span className="min-w-0"><span className="block truncate font-semibold text-ink">{coin.name}</span><span className="text-[11px] uppercase text-muted">{coin.symbol}</span></span></Link> },
      { key: "price", header: "Price", align: "right", sort: (coin) => coin.current_price ?? -Infinity, className: "whitespace-nowrap tabular-nums font-medium text-ink", render: (coin) => coin.current_price === null ? "—" : formatPrice(coin.current_price) },
      ...changes.map((changePeriod) => ({ key: changePeriod, header: changeLabel ?? changePeriod, align: "right" as const, hideOnMobile: changePeriod !== "24h", hideBelowXL: changePeriod !== "24h", className: "whitespace-nowrap tabular-nums", sort: (coin: Row) => (coin[changeByPeriod[changePeriod]] as number | null) ?? -Infinity, render: (coin: Row) => { const value = coin[changeByPeriod[changePeriod]] as number | null; return value === null ? <span className="text-muted">—</span> : <PriceChangeIndicator value={value} variant="text" />; } })),
      ...(showTrend ? [{ key: "spark", header: "7d Trend", align: "right" as const, hideBelowXL: true, render: (coin: Row) => <Sparkline values={coin.sparkline_in_7d?.price ?? null} /> }] : []),
      { key: "volume", header: "24h Volume", align: "right", hideOnMobile: true, hideBelowXL: true, sort: (coin) => coin.total_volume ?? -Infinity, className: "whitespace-nowrap tabular-nums", render: (coin) => coin.displayVolume ?? (coin.total_volume === null ? "—" : usdCompact(coin.total_volume)) },
      ...(showMarketCap ? [{ key: "mcap", header: "Market Cap", align: "right" as const, hideOnMobile: true, sort: (coin: Row) => coin.market_cap ?? -Infinity, className: "tabular-nums", render: (coin: Row) => coin.displayMarketCap ?? (coin.market_cap === null ? "—" : usdCompact(coin.market_cap)) }] : []),
    ];
  }, [changeLabel, period, rankLabel, showAllPeriods, showMarketCap, showTrend]);

  return <div className="mp-market-table overflow-hidden rounded-[var(--radius-surface)] border border-line/90 bg-card shadow-card">
    {title && <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3"><h2 className="text-sm font-semibold text-ink">{title}</h2><span className="text-xs tabular-nums text-muted">{coins.length} assets</span></div>}
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3"><SearchInput value={query} onChange={setQuery} placeholder="Search this page" className="w-full sm:w-64" /><p className="text-xs text-muted">{filtered.length} of {coins.length} assets on this page</p></div>
    <DataTable columns={columns} rows={filtered} rowKey={(coin) => coin.id} minWidth={minWidth} dense striped emptyTitle={emptyTitle} emptyDescription={emptyDescription} />
    {footer}
  </div>;
}
