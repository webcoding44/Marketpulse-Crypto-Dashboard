export type RwaAssetType = "stock" | "commodity" | "etf";

export type RwaSortOrder =
  | "market_cap_desc"
  | "market_cap_asc"
  | "volume_desc"
  | "volume_asc"
  | "id_asc"
  | "id_desc";

export interface RwaSparkline {
  price?: number[] | null;
}

export interface RwaTokenizedMarketData {
  current_price?: number | null;
  market_cap?: number | null;
  total_volume?: number | null;
  high_24h?: number | null;
  low_24h?: number | null;
  price_change_24h?: number | null;
  price_change_percentage_24h?: number | null;
  market_cap_change_24h?: number | null;
  market_cap_change_percentage_24h?: number | null;
  last_updated?: string | null;
  sparkline_in_7d?: RwaSparkline | null;
  price_change_percentage_1h_in_currency?: number | null;
  price_change_percentage_24h_in_currency?: number | null;
  price_change_percentage_7d_in_currency?: number | null;
  price_change_percentage_14d_in_currency?: number | null;
  price_change_percentage_30d_in_currency?: number | null;
  price_change_percentage_200d_in_currency?: number | null;
  price_change_percentage_1y_in_currency?: number | null;
}

export interface RwaMarketItem {
  id: string;
  symbol: string;
  name: string;
  asset_type: RwaAssetType;
  image?: string | null;
  tokenized_market_data: RwaTokenizedMarketData | null;
}

export interface RwaListItem {
  id: string;
  symbol: string;
  name: string;
  asset_type: RwaAssetType;
}

export interface RwaIssuerDetails {
  id?: string | null;
  name?: string | null;
  [key: string]: unknown;
}

export interface RwaToken {
  id?: string | null;
  name?: string | null;
  symbol?: string | null;
  platforms?: Record<string, string> | null;
  issuer_details?: RwaIssuerDetails | null;
  [key: string]: unknown;
}

export interface RwaDetail extends RwaListItem {
  image?: string | null;
  tokens?: RwaToken[] | null;
  tokenized_market_data?: RwaTokenizedMarketData | null;
  perps_market_data?: Record<string, unknown> | null;
  [key: string]: unknown;
}

export interface RwaMarketsParams {
  assetType?: RwaAssetType;
  ids?: string[];
  page?: number;
  perPage?: number;
  order?: RwaSortOrder;
  sparkline?: boolean;
  priceChangePercentage?: string;
}

export interface RwaMarketsResult {
  data: RwaMarketItem[];
  page: number;
  perPage: number;
}
