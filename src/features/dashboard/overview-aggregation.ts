import "server-only";
import { coingeckoRequestWithMetadata } from "@/lib/coingecko/client";
import { getCoinMarketsWithMetadata, getCoinCategoriesWithMetadata, getTrendingCoinsAndNfts } from "@/lib/coingecko/market-service";
import { getExchanges } from "@/lib/coingecko/exchange-service";
import { getDerivatives, getDerivativesTrackingOptions } from "@/lib/coingecko/derivatives-service";
import { getGlobalDefiData, getOnchainNetworks, getTrendingPools } from "@/lib/coingecko/onchain-service";
import { getRwaMarkets } from "@/lib/coingecko/rwa-service";
import type { UTCTimestamp } from "lightweight-charts";
import type { CoinMarketData, CoinCategory, TrendingCoin } from "@/lib/coingecko/market-types";
import type { ExchangeListItem } from "@/lib/coingecko/exchange-types";
import type { DerivativeTicker, DerivativesTrackingOptions } from "@/lib/coingecko/derivatives-types";
import type { GlobalDefiData, OnchainNetwork, OnchainPool } from "@/lib/coingecko/onchain-types";
import type { TrendingNftItem } from "@/lib/coingecko/nft-types";
import type { RwaMarketItem } from "@/lib/coingecko/rwa-types";

type Section<T> = { data: T | null; fetchedAt: string | null; error: string | null };
type GlobalStats = {
  activeCryptocurrencies: number | null;
  markets: number | null;
  totalMarketCapUsd: number | null;
  totalVolumeUsd: number | null;
  marketCapChangePercentage24h: number | null;
  btcDominance: number | null;
  ethDominance: number | null;
};
type ChartPoint = { time: UTCTimestamp; value: number };
type DerivativesSnapshot = { tickers: DerivativeTicker[]; tracking: DerivativesTrackingOptions };
type DefiSnapshot = { stats: GlobalDefiData | null; networks: OnchainNetwork[]; pools: OnchainPool[]; errors: { stats: string | null; networks: string | null; pools: string | null } };

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
function number(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "This data section is temporarily unavailable.";
}
async function section<T>(load: () => Promise<{ data: T; fetchedAt?: string } | T>): Promise<Section<T>> {
  try {
    const result = await load();
    if (isRecord(result) && "data" in result) {
      return { data: result.data as T, fetchedAt: typeof result.fetchedAt === "string" ? result.fetchedAt : null, error: null };
    }
    return { data: result as T, fetchedAt: null, error: null };
  } catch (error) {
    return { data: null, fetchedAt: null, error: errorMessage(error) };
  }
}

async function getGlobalStats(): Promise<{ data: GlobalStats; fetchedAt: string }> {
  const response = await coingeckoRequestWithMetadata<unknown>("/global", undefined, 60);
  const root = isRecord(response.data) && isRecord(response.data.data) ? response.data.data : {};
  const marketCap = isRecord(root.total_market_cap) ? number(root.total_market_cap.usd) : null;
  const volume = isRecord(root.total_volume) ? number(root.total_volume.usd) : null;
  const dominance = isRecord(root.market_cap_percentage) ? root.market_cap_percentage : {};
  const change = isRecord(root.market_cap_change_percentage_24h_usd) ? number(root.market_cap_change_percentage_24h_usd.usd) : number(root.market_cap_change_percentage_24h_usd);
  return {
    data: {
      activeCryptocurrencies: number(root.active_cryptocurrencies),
      markets: number(root.markets),
      totalMarketCapUsd: marketCap,
      totalVolumeUsd: volume,
      marketCapChangePercentage24h: change,
      btcDominance: number(dominance.btc),
      ethDominance: number(dominance.eth),
    },
    fetchedAt: response.fetchedAt,
  };
}

async function getBitcoinChart(): Promise<{ data: ChartPoint[]; fetchedAt: string }> {
  const response = await coingeckoRequestWithMetadata<unknown>("/coins/bitcoin/market_chart", new URLSearchParams({ vs_currency: "usd", days: "365" }), 300);
  const root = isRecord(response.data) ? response.data : {};
  const prices = Array.isArray(root.prices) ? root.prices : [];
  const data = prices.flatMap((point): ChartPoint[] => {
    if (!Array.isArray(point) || point.length < 2 || typeof point[0] !== "number" || typeof point[1] !== "number" || !Number.isFinite(point[0]) || !Number.isFinite(point[1])) return [];
    return [{ time: Math.floor(point[0] / 1000) as UTCTimestamp, value: point[1] }];
  });
  if (!data.length) throw new Error("CoinGecko did not return Bitcoin price history.");
  return { data, fetchedAt: response.fetchedAt };
}

export async function getOverviewDashboardData() {
  const [global, markets, trending, categories, exchanges, defi, rwa, marketChart] = await Promise.all([
    section(getGlobalStats),
    section(getCoinMarketsWithMetadata.bind(null, { page: 1, perPage: 250, sparkline: true, priceChangePercentage: ["1h", "24h", "7d"] })),
    section(getTrendingCoinsAndNfts),
    section(getCoinCategoriesWithMetadata),
    section(async () => ({ data: await getExchanges({ page: 1, perPage: 5 }) })),
    section(async (): Promise<DefiSnapshot> => {
      const [stats, networks, pools] = await Promise.all([section(getGlobalDefiData), section(getOnchainNetworks), section(() => getTrendingPools({ page: 1, duration: "24h" }))]);
      return { stats: stats.data, networks: networks.data ?? [], pools: pools.data ?? [], errors: { stats: stats.error, networks: networks.error, pools: pools.error } };
    }),
    section(async () => ({ data: (await getRwaMarkets({ page: 1, perPage: 8, order: "market_cap_desc", sparkline: false, priceChangePercentage: "24h" })).data })),
    section(getBitcoinChart),
  ]);

  const derivatives = await section(async (): Promise<DerivativesSnapshot> => {
    const tracking = await getDerivativesTrackingOptions(markets.data?.slice(0, 100).map(({ id, name, symbol }) => ({ id, name, symbol })));
    const tickers = await getDerivatives({
      coinIds: tracking.coins.map((coin) => coin.id),
      rwaIds: tracking.rwas.map((asset) => asset.id),
      exchangeIds: tracking.trackedExchangeIds,
      page: 1,
      perPage: 100,
      order: "open_interest_desc",
    });
    return { tickers, tracking };
  });

  const marketCoins = markets.data ?? [];
  const change24h = (coin: CoinMarketData) => coin.price_change_percentage_24h_in_currency;
  const movingCoins = marketCoins.filter((coin) => (coin.total_volume ?? 0) >= 50_000 && change24h(coin) !== null);
  const trendingData = trending.data;
  const chartData = marketChart.data;
  const latestChartPoint = chartData?.at(-1) ?? null;
  return {
    global,
    markets: { ...markets, data: marketCoins },
    featuredCoins: marketCoins.filter((coin) => ["bitcoin", "ethereum", "solana", "binancecoin"].includes(coin.id)),
    topCoins: marketCoins.slice(0, 10),
    gainers: [...movingCoins].filter((coin) => (change24h(coin) ?? -Infinity) > 0).sort((a, b) => (change24h(b) ?? 0) - (change24h(a) ?? 0)).slice(0, 5),
    losers: [...movingCoins].filter((coin) => (change24h(coin) ?? Infinity) < 0).sort((a, b) => (change24h(a) ?? 0) - (change24h(b) ?? 0)).slice(0, 5),
    moverSourceCount: marketCoins.length,
    trendingCoins: trendingData?.coins.data.slice(0, 7) ?? [],
    trendingNfts: trendingData?.nfts.data.slice(0, 5) ?? [],
    categories: categories.data?.slice(0, 8) ?? [],
    exchanges: exchanges.data ?? [],
    derivatives: derivatives.data,
    defi: defi.data,
    rwaAssets: rwa.data ?? [],
    marketChart: chartData ?? [],
    chartPriceChange: chartData && chartData.length > 1 ? ((latestChartPoint!.value / chartData[0].value) - 1) * 100 : null,
    fetchedAt: new Date().toISOString(),
    sectionErrors: {
      global: global.error,
      markets: markets.error,
      trending: trending.error,
      categories: categories.error,
      exchanges: exchanges.error,
      derivatives: derivatives.error,
      defi: defi.error,
      rwa: rwa.error,
      marketChart: marketChart.error,
    },
  };
}

export type OverviewDashboardData = Awaited<ReturnType<typeof getOverviewDashboardData>>;
