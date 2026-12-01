"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Layers } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { SearchInput } from "@/components/shared/search-input";
import { DataTable, type Column } from "@/components/shared/data-table";
import { PriceChangeIndicator } from "@/components/shared/price-change-indicator";
import { CoinLogo } from "@/components/shared/coin-logo";
import type { CoinCategory, CoinMarketData } from "@/lib/coingecko/market-types";
import { formatPrice, usdCompact } from "@/lib/utils";

const categorySorts = ["market_cap_desc", "market_cap_asc", "market_cap_change_24h_desc", "market_cap_change_24h_asc", "name_asc", "name_desc", "volume"] as const;
type CategorySort = (typeof categorySorts)[number];

function UpdateTime({ value }: { value: string }) {
  return <p className="text-xs text-muted">CoinGecko response time {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date(value))} UTC</p>;
}

function CategoryCoinList({ category, coins, page, perPage, order }: { category: CoinCategory; coins: CoinMarketData[]; page: number; perPage: number; order: CategorySort }) {
  const columns: Column<CoinMarketData>[] = [
    { key: "rank", header: "Rank", align: "right", sort: (coin) => coin.market_cap_rank ?? Number.MAX_SAFE_INTEGER, render: (coin) => coin.market_cap_rank ?? "—" },
    { key: "coin", header: "Coin", sort: (coin) => coin.name, sticky: true, render: (coin) => <Link href={`/coins/${coin.id}`} className="flex items-center gap-2.5 hover:text-primary"><CoinLogo symbol={coin.symbol.toUpperCase()} color="var(--palette-series-purple)" image={coin.image} size={30} /><span><span className="block font-semibold text-ink">{coin.name}</span><span className="text-[11px] uppercase text-muted">{coin.symbol}</span></span></Link> },
    { key: "price", header: "Price", align: "right", sort: (coin) => coin.current_price ?? -Infinity, className: "tabular-nums", render: (coin) => coin.current_price === null ? "—" : formatPrice(coin.current_price) },
    { key: "change", header: "24h", align: "right", sort: (coin) => coin.price_change_percentage_24h_in_currency ?? -Infinity, render: (coin) => coin.price_change_percentage_24h_in_currency === null ? <span className="text-muted">—</span> : <PriceChangeIndicator value={coin.price_change_percentage_24h_in_currency} variant="text" /> },
    { key: "volume", header: "24h Volume", align: "right", sort: (coin) => coin.total_volume ?? -Infinity, render: (coin) => coin.total_volume === null ? "—" : usdCompact(coin.total_volume) },
    { key: "cap", header: "Market Cap", align: "right", sort: (coin) => coin.market_cap ?? -Infinity, render: (coin) => coin.market_cap === null ? "—" : usdCompact(coin.market_cap) },
  ];
  const pageUrl = (target: number) => {
    const params = new URLSearchParams({ tab: "categories", category: category.id, order, page: String(target), perPage: String(perPage) });
    return `/markets?${params.toString()}`;
  };
  const previous = pageUrl(Math.max(1, page - 1));
  const next = pageUrl(page + 1);
  return <Card className="overflow-hidden"><CardHeader title={`${category.name} coins`} subtitle={`Page ${page} · ${perPage} coins per page`} /><DataTable columns={columns} rows={coins} rowKey={(coin) => coin.id} minWidth={800} dense striped emptyTitle="No assets listed on this page" emptyDescription="CoinGecko returned no coin market rows for this category page." /><div className="flex justify-between border-t border-line px-5 py-3 text-sm">{page > 1 ? <Link href={previous} className="text-primary">Previous</Link> : <span />}{coins.length === perPage && <Link href={next} className="text-primary">Next</Link>}</div></Card>;
}

export function CategoriesView({ categories, checkedAt, selectedCategory, categoryCoins = [], page = 1, perPage = 50 }: { categories: CoinCategory[]; checkedAt: string; selectedCategory?: CoinCategory; categoryCoins?: CoinMarketData[]; page?: number; perPage?: number }) {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedSort = searchParams.get("order");
  const sort: CategorySort = categorySorts.includes(requestedSort as CategorySort) ? requestedSort as CategorySort : "market_cap_desc";
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const rows = categories.filter((category) => category.name.toLowerCase().includes(needle));
    const compare = (a: CoinCategory, b: CoinCategory) => {
      if (sort === "name_asc" || sort === "name_desc") return a.name.localeCompare(b.name);
      const field = sort.startsWith("market_cap_change")
        ? "market_cap_change_24h"
        : sort === "volume"
          ? "volume_24h"
          : "market_cap";
      return (a[field] ?? -Infinity) - (b[field] ?? -Infinity);
    };
    const direction = sort.endsWith("_asc") ? 1 : -1;
    return rows.sort((a, b) => compare(a, b) * direction);
  }, [categories, query, sort]);
  const categoriesHref = (categoryId?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "categories");
    params.set("order", sort);
    params.delete("page");
    if (categoryId) params.set("category", categoryId);
    else params.delete("category");
    return `/markets?${params.toString()}`;
  };
  const categoryColumns: Column<CoinCategory>[] = [
    { key: "name", header: "Category", sort: (category) => category.name, render: (category) => <Link href={`/markets?tab=categories&category=${encodeURIComponent(category.id)}`} className="block max-w-[380px] truncate font-semibold text-ink hover:text-primary" title={category.name}>{category.name}</Link> },
    { key: "top", header: "Top coins", hideOnMobile: true, render: (category) => <span className="flex -space-x-2">{category.top_3_coins.slice(0, 3).map((image, index) => <span key={`${category.id}-${index}`} className="rounded-full ring-2 ring-card"><CoinLogo symbol={(category.top_3_coins_id[index] ?? "?").slice(0, 3).toUpperCase()} color="var(--palette-series-purple)" image={image} size={27} /></span>)}</span> },
    { key: "change", header: "24h", align: "right", sort: (category) => category.market_cap_change_24h ?? -Infinity, render: (category) => category.market_cap_change_24h === null ? <span className="text-muted">—</span> : <PriceChangeIndicator value={category.market_cap_change_24h} /> },
    { key: "mcap", header: "Market Cap", align: "right", sort: (category) => category.market_cap ?? -Infinity, className: "whitespace-nowrap tabular-nums font-medium text-ink", render: (category) => category.market_cap === null ? "—" : usdCompact(category.market_cap) },
    { key: "vol", header: "24h Volume", hideBelowXL: true, align: "right", sort: (category) => category.volume_24h ?? -Infinity, className: "whitespace-nowrap tabular-nums", render: (category) => category.volume_24h === null ? "—" : usdCompact(category.volume_24h) },
    { key: "updated", header: "Updated", hideBelowXL: true, align: "right", render: (category) => category.updated_at ? new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(category.updated_at)) : "—" },
  ];
  const leaders = [...categories].sort((a, b) => (b.market_cap ?? -Infinity) - (a.market_cap ?? -Infinity)).slice(0, 5);
  return <div className="space-y-4"><div className="flex flex-wrap items-start justify-between gap-3"><PageHeader title={selectedCategory ? selectedCategory.name : "Categories"} description={selectedCategory ? "Assets in this CoinGecko market category." : "Sector market capitalization, 24-hour momentum and leading assets from CoinGecko."} />{selectedCategory && <Link href={categoriesHref()} className="rounded-lg border border-line px-3 py-2 text-sm text-muted hover:bg-soft">All categories</Link>}</div><UpdateTime value={checkedAt} />{selectedCategory ? <CategoryCoinList category={selectedCategory} coins={categoryCoins} page={page} perPage={perPage} order={sort} /> : <><div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">{leaders.map((category) => <Link key={category.id} href={categoriesHref(category.id)}><Card className="h-full p-4 transition-colors hover:border-primary/30"><div className="flex items-center justify-between gap-2"><span className="truncate text-sm font-semibold text-ink">{category.name}</span>{category.market_cap_change_24h === null ? <span className="text-muted">—</span> : <PriceChangeIndicator value={category.market_cap_change_24h} />}</div><div className="mt-3 text-lg font-semibold tabular-nums text-ink">{category.market_cap === null ? "—" : usdCompact(category.market_cap)}</div><div className="mt-1 text-xs text-muted">Market capitalization</div></Card></Link>)}</div><Card className="overflow-hidden"><CardHeader title="All Categories" subtitle={`${filtered.length} sectors`} icon={<Layers />} /><div className="flex flex-wrap gap-2.5 px-4 py-3"><SearchInput value={query} onChange={setQuery} placeholder="Search categories" className="w-full sm:w-64" /><select aria-label="Sort categories" value={sort} onChange={(event) => {
          const params = new URLSearchParams(searchParams.toString());
          params.set("tab", "categories");
          params.set("order", event.target.value);
          params.delete("page");
          params.delete("category");
          router.push(`/markets?${params.toString()}`);
        }} className="h-9 rounded-xl border border-line bg-card px-3 text-[13px] text-ink"><option value="market_cap_desc">Market cap (high to low)</option><option value="market_cap_asc">Market cap (low to high)</option><option value="market_cap_change_24h_desc">24h change (high to low)</option><option value="market_cap_change_24h_asc">24h change (low to high)</option><option value="name_asc">Name (A to Z)</option><option value="name_desc">Name (Z to A)</option><option value="volume">24h volume</option></select></div><DataTable columns={categoryColumns} rows={filtered} rowKey={(category) => category.id} pageSize={12} minWidth={850} dense striped emptyTitle="No categories found" /></Card></>}</div>;
}
