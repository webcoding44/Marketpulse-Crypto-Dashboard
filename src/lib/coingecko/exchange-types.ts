export type ExchangeTickerOrder =
  | "market_cap_asc" | "market_cap_desc" | "last_traded_at_desc" | "last_traded_at_asc"
  | "volume_desc" | "volume_asc" | "base_target";

export type ExchangeVolumeDays = 1 | 7 | 14 | 30 | 90 | 180 | 365;

export interface ExchangeListItem {
  id: string;
  name: string;
  year_established?: number | null;
  country?: string | null;
  description?: string | null;
  url?: string | null;
  image?: string | null;
  has_trading_incentive?: boolean | null;
  trust_score?: number | null;
  trust_score_rank?: number | null;
  trade_volume_24h_btc?: number | null;
}

export interface ExchangeIdName {
  id: string;
  name: string;
}

export interface ExchangeTickerMarket {
  name?: string | null;
  identifier?: string | null;
  has_trading_incentive?: boolean | null;
  logo?: string | null;
}

export interface ExchangeTicker {
  base: string;
  target: string;
  market?: ExchangeTickerMarket | null;
  last?: number | null;
  volume?: number | null;
  converted_last?: { btc?: number | null; eth?: number | null; usd?: number | null } | null;
  converted_volume?: { btc?: number | null; eth?: number | null; usd?: number | null } | null;
  trust_score?: "green" | "yellow" | null;
  bid_ask_spread_percentage?: number | null;
  timestamp?: string | null;
  last_traded_at?: string | null;
  last_fetch_at?: string | null;
  is_anomaly?: boolean | null;
  is_stale?: boolean | null;
  trade_url?: string | null;
  coin_id?: string | null;
  target_coin_id?: string | null;
  coin_mcap_usd?: number | null;
  cost_to_move_up_usd?: number | null;
  cost_to_move_down_usd?: number | null;
}

export interface ExchangeTickersResponse {
  name: string;
  tickers: ExchangeTicker[];
  page?: number;
}

export interface ExchangeDetails extends ExchangeListItem {
  facebook_url?: string | null;
  reddit_url?: string | null;
  telegram_url?: string | null;
  slack_url?: string | null;
  twitter_handle?: string | null;
  other_url_1?: string | null;
  other_url_2?: string | null;
  centralized?: boolean | null;
  public_notice?: string | null;
  alert_notice?: string | null;
  coins?: number | null;
  pairs?: number | null;
  tickers?: ExchangeTicker[] | null;
  status_updates?: { description?: string | null; category?: string | null; created_at?: string | null }[] | null;
}

export interface ExchangeVolumeChartPoint {
  timestamp: number;
  volume: number;
}

export interface ExchangeQueryParams {
  page?: number;
  perPage?: number;
}

export interface ExchangeTickerQueryParams {
  page?: number;
  coinIds?: string[];
  order?: ExchangeTickerOrder;
  includeExchangeLogo?: boolean;
  depth?: boolean;
}
