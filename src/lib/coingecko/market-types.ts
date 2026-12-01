export type MarketChangePeriod = "1h" | "24h" | "7d" | "14d" | "30d" | "200d" | "1y";
export type MarketOrder = "market_cap_desc" | "market_cap_asc" | "volume_desc" | "volume_asc" | "id_asc" | "id_desc";
export type CategoryOrder = "market_cap_desc" | "market_cap_asc" | "name_asc" | "name_desc" | "market_cap_change_24h_desc" | "market_cap_change_24h_asc";
export type MoverDuration = "1h" | "24h" | "7d" | "14d" | "30d";
export type CoinMarketChangeKey =
  | "price_change_percentage_1h_in_currency"
  | "price_change_percentage_24h_in_currency"
  | "price_change_percentage_7d_in_currency"
  | "price_change_percentage_14d_in_currency"
  | "price_change_percentage_30d_in_currency";

export interface CoinMarketData {
  id: string;
  name: string;
  symbol: string;
  image: string | null;
  market_cap_rank: number | null;
  current_price: number | null;
  price_change_percentage_1h_in_currency: number | null;
  price_change_percentage_24h_in_currency: number | null;
  price_change_percentage_7d_in_currency: number | null;
  price_change_percentage_14d_in_currency: number | null;
  price_change_percentage_30d_in_currency: number | null;
  market_cap: number | null;
  total_volume: number | null;
  high_24h: number | null;
  low_24h: number | null;
  circulating_supply: number | null;
  max_supply: number | null;
  sparkline_in_7d: { price: number[] } | null;
  last_updated: string | null;
}

export interface TrendingCoinItem {
  id: string;
  name: string;
  symbol: string;
  market_cap_rank: number | null;
  thumb: string | null;
  small: string | null;
  large: string | null;
  score: number | null;
  data: {
    price: number | null;
    price_change_percentage_24h: { usd?: number | null; [currency: string]: number | null | undefined } | null;
    market_cap: string | null;
    total_volume: string | null;
  } | null;
}

export interface TrendingCoin {
  item: TrendingCoinItem;
  market: CoinMarketData | null;
  position: number;
}

export interface CoinCategory {
  id: string;
  name: string;
  market_cap: number | null;
  market_cap_change_24h: number | null;
  content: string | null;
  top_3_coins_id: string[];
  top_3_coins: string[];
  volume_24h: number | null;
  updated_at: string | null;
}

export interface MarketMover {
  id: string;
  symbol: string;
  name: string;
  image: string | null;
  market_cap_rank: number | null;
  price: number | null;
  volume_24h: number | null;
  change: number | null;
}

export interface MarketMoversResult {
  fetchedAt: string;
  duration: MoverDuration;
  source: "official" | "market-page-fallback";
  fallbackMessage: string | null;
  datasetCount: number | null;
  minimumVolumeUsd: number;
  top_gainers: MarketMover[];
  top_losers: MarketMover[];
}

export interface MarketFetchResult<T> {
  data: T;
  fetchedAt: string;
}

export interface CoinMarketsParams {
  page?: number;
  perPage?: number;
  order?: MarketOrder;
  category?: string;
  ids?: string[];
  sparkline?: boolean;
  priceChangePercentage?: MarketChangePeriod[];
}
