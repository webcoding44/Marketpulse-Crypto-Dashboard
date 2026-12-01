export type NftListOrder =
  | "h24_volume_usd_desc" | "h24_volume_usd_asc"
  | "h24_volume_native_desc" | "h24_volume_native_asc"
  | "floor_price_native_desc" | "floor_price_native_asc"
  | "market_cap_native_desc" | "market_cap_native_asc"
  | "market_cap_usd_desc" | "market_cap_usd_asc";

export interface NftCollectionListItem {
  id: string;
  contract_address?: string | null;
  name: string;
  asset_platform_id?: string | null;
  symbol?: string | null;
}

export interface NftPriceChange {
  usd?: number | null;
  native_currency?: number | null;
}

export interface NftNumericValue {
  usd?: number | null;
  native_currency?: number | null;
}

export interface NftCollectionDetail {
  id: string;
  web_slug?: string | null;
  name: string;
  symbol?: string | null;
  contract_address?: string | null;
  asset_platform_id?: string | null;
  image?: { small?: string | null; small_2x?: string | null } | null;
  banner_image?: string | null;
  description?: string | null;
  market_cap_rank?: number | null;
  floor_price?: NftNumericValue | null;
  market_cap?: NftNumericValue | null;
  volume_24h?: NftNumericValue | null;
  floor_price_in_usd_24h_percentage_change?: number | null;
  floor_price_24h_percentage_change?: NftPriceChange | number | null;
  market_cap_24h_percentage_change?: NftPriceChange | null;
  volume_24h_percentage_change?: NftPriceChange | null;
  floor_price_7d_percentage_change?: NftPriceChange | null;
  floor_price_30d_percentage_change?: NftPriceChange | null;
  number_of_unique_addresses?: number | null;
  total_supply?: number | null;
  one_day_sales?: number | null;
  one_day_average_sale_price?: number | null;
  native_currency?: string | null;
  native_currency_symbol?: string | null;
  links?: { homepage?: string | null; twitter?: string | null; discord?: string | null } | null;
  explorers?: { name?: string | null; link?: string | null }[] | null;
}

export interface TrendingNftItem {
  id: string;
  name: string;
  symbol?: string | null;
  thumb?: string | null;
  nft_contract_id?: number | null;
  native_currency_symbol?: string | null;
  floor_price_in_native_currency?: number | null;
  floor_price_24h_percentage_change?: number | null;
  data?: {
    floor_price?: string | null;
    floor_price_in_usd_24h_percentage_change?: string | number | null;
    h24_volume?: string | null;
    h24_average_sale_price?: string | null;
    sparkline?: string | null;
    content?: { title?: string | null; description?: string | null } | null;
  } | null;
}

export interface TrendingSearchResponse {
  nfts: TrendingNftItem[];
}

export interface NftListParams {
  page?: number;
  perPage?: number;
  order?: NftListOrder;
}

export interface NftTopCollection {
  collection: NftCollectionListItem;
  detail: NftCollectionDetail | null;
}
