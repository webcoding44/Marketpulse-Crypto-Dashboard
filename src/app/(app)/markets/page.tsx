import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CoinListView, type CoinListVariant } from "@/features/markets/coin-list-view";
import { CategoriesView } from "@/features/markets/categories-view";
import { LiveCoinMarketsView, LiveMoversView, LiveTrendingView } from "@/features/markets/live-market-view";
import { MarketTabs } from "@/features/markets/market-tabs";
import { getCoinCategoriesWithMetadata, getCoinMarketsWithMetadata, getMarketMovers, getTrendingCoins } from "@/lib/coingecko/market-service";
import type { CategoryOrder, MoverDuration } from "@/lib/coingecko/market-types";

export const metadata: Metadata = { title: "Markets" };

const legacyTabs: Record<string, CoinListVariant> = { coins: "all", "all-coins": "all" };
const moversTabs = ["gainers", "losers"] as const;
const durations: MoverDuration[] = ["1h", "24h", "7d", "14d", "30d"];
const categoryOrders: CategoryOrder[] = ["market_cap_desc", "market_cap_asc", "name_asc", "name_desc", "market_cap_change_24h_desc", "market_cap_change_24h_asc"];
type Params = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
const positiveInt = (value: string | undefined, fallback: number, max?: number) => {
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1) return fallback;
  return max ? Math.min(parsed, max) : parsed;
};

export default async function Page({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const tab = first(params.tab) ?? "all";
  if (tab in legacyTabs) redirect(tab === "coins" ? "/markets" : `/markets?tab=${legacyTabs[tab]}`);
  if (tab === "all") {
    const page = positiveInt(first(params.page), 1);
    const perPage = positiveInt(first(params.perPage), 50, 250);
    const response = await getCoinMarketsWithMetadata({ page, perPage, sparkline: true });
    return <LiveCoinMarketsView coins={response.data} page={page} perPage={perPage} checkedAt={response.fetchedAt} />;
  }
  if (tab === "trending") {
    const response = await getTrendingCoins();
    return <LiveTrendingView trending={response.data} checkedAt={response.fetchedAt} />;
  }
  if ((moversTabs as readonly string[]).includes(tab)) {
    const durationParam = first(params.duration);
    const duration = durations.includes(durationParam as MoverDuration) ? durationParam as MoverDuration : "24h";
    const result = await getMarketMovers(duration);
    return <LiveMoversView result={result} loser={tab === "losers"} checkedAt={result.fetchedAt} />;
  }
  if (tab === "categories") {
    const orderParam = first(params.order);
    const order = categoryOrders.includes(orderParam as CategoryOrder) ? orderParam as CategoryOrder : "market_cap_desc";
    const response = await getCoinCategoriesWithMetadata(order);
    const categories = response.data;
    const categoryId = first(params.category);
    const selectedCategory = categories.find((category) => category.id === categoryId);
    const page = positiveInt(first(params.page), 1);
    const perPage = positiveInt(first(params.perPage), 50, 250);
    const categoryResponse = selectedCategory ? await getCoinMarketsWithMetadata({ category: selectedCategory.id, page, perPage, sparkline: true }) : null;
    return <div className="space-y-6"><MarketTabs active="categories" /><CategoriesView categories={categories} checkedAt={categoryResponse?.fetchedAt ?? response.fetchedAt} selectedCategory={selectedCategory} categoryCoins={categoryResponse?.data ?? []} page={page} perPage={perPage} /></div>;
  }
  const variants: CoinListVariant[] = ["new", "stablecoins"];
  if (variants.includes(tab as CoinListVariant)) return <CoinListView variant={tab as CoinListVariant} />;
  redirect("/markets");
}
