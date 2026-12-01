export type DerivativeContractType = "perpetual" | "futures";
export type DerivativeOrder = "open_interest_desc" | "open_interest_asc" | "volume_desc" | "volume_asc";
export type DerivativesExchangeOrder = "open_interest_btc_desc" | "open_interest_btc_asc" | "trade_volume_24h_btc_desc" | "trade_volume_24h_btc_asc" | "name_asc" | "name_desc";
export type DerivativesIncludeTickers = "all" | "unexpired";
export type NumericValue = number | string | null;

export interface DerivativeTicker {
  market: string;
  symbol: string;
  index_id: string;
  coin_id: string | null;
  rwa_id: string | null;
  exchange_id: string;
  price: string;
  price_percentage_change_24h: number | null;
  contract_type: DerivativeContractType | string;
  index: number | null;
  basis: number | null;
  spread: number | null;
  funding_rate: number | null;
  open_interest: number | null;
  volume_24h: number | null;
  last_traded_at: number | null;
  expired_at: number | null;
}

export interface DerivativesExchange {
  id: string;
  name: string;
  open_interest_btc: NumericValue;
  trade_volume_24h_btc: NumericValue;
  number_of_perpetual_pairs: number | null;
  number_of_futures_pairs: number | null;
  image?: string | null;
  year_established?: number | null;
  country?: string | null;
  description?: string | null;
  url?: string | null;
}

export interface DerivativesExchangeIdName {
  id: string;
  name: string;
}

export interface DerivativesExchangeTicker {
  symbol: string;
  base?: string | null;
  target?: string | null;
  coin_id?: string | null;
  target_coin_id?: string | null;
  rwa_id?: string | null;
  trade_url?: string | null;
  contract_type?: DerivativeContractType | string | null;
  last?: NumericValue;
  h24_percentage_change?: number | null;
  index?: number | null;
  index_basis_percentage?: number | null;
  bid_ask_spread?: number | null;
  funding_rate?: number | null;
  open_interest_usd?: NumericValue;
  h24_volume?: NumericValue;
  converted_volume?: { btc?: NumericValue; eth?: NumericValue; usd?: NumericValue } | null;
  converted_last?: { btc?: NumericValue; eth?: NumericValue; usd?: NumericValue } | null;
  last_traded?: number | null;
  expired_at?: number | null;
}

export interface DerivativesExchangeDetails extends Omit<DerivativesExchange, "id"> {
  tickers: DerivativesExchangeTicker[];
}

export interface CoinTrackingOption { id: string; name: string; symbol: string }
export interface RwaTrackingOption { id: string; name: string; symbol: string }
export interface DerivativesTrackingOptions {
  coins: CoinTrackingOption[];
  rwas: RwaTrackingOption[];
  exchanges: DerivativesExchangeIdName[];
  rankedExchanges: DerivativesExchange[];
  trackedExchangeIds: string[];
}

export interface DerivativesQuery {
  coinIds: string[];
  rwaIds: string[];
  exchangeIds: string[];
  contractType?: DerivativeContractType;
  page?: number;
  perPage?: number;
  order?: DerivativeOrder;
}

export interface DerivativesExchangesQuery {
  page?: number;
  perPage?: number;
  order?: DerivativesExchangeOrder;
}
