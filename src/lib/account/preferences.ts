export const CURRENCIES = ["USD", "EUR", "GBP", "JPY"] as const;
export const THEMES = ["light", "dark", "system"] as const;
export const TIMEFRAMES = ["1H", "24H", "7D", "30D"] as const;
export const TABLE_DENSITIES = ["comfortable", "compact"] as const;
export const NUMBER_FORMATS = ["compact", "full"] as const;
export const MARKET_SORTS = ["market_cap_desc", "volume_desc", "change_desc", "price_desc"] as const;
export const LANDING_PAGES = ["/dashboard", "/markets", "/discover"] as const;

export type CurrencyPreference = (typeof CURRENCIES)[number];
export type ThemePreference = (typeof THEMES)[number];
export type TimeframePreference = (typeof TIMEFRAMES)[number];
export type TableDensity = (typeof TABLE_DENSITIES)[number];
export type NumberFormat = (typeof NUMBER_FORMATS)[number];
export type MarketSort = (typeof MARKET_SORTS)[number];
export type LandingPage = (typeof LANDING_PAGES)[number];

export interface UserPreferences {
  currency: CurrencyPreference;
  theme: ThemePreference;
  defaultTimeframe: TimeframePreference;
  tableDensity: TableDensity;
  numberFormat: NumberFormat;
  defaultSort: MarketSort;
  landingPage: LandingPage;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  currency: "USD",
  theme: "system",
  defaultTimeframe: "24H",
  tableDensity: "comfortable",
  numberFormat: "compact",
  defaultSort: "market_cap_desc",
  landingPage: "/dashboard",
};

export function isUserPreferences(value: unknown): value is UserPreferences {
  if (!value || typeof value !== "object") return false;
  const prefs = value as Record<string, unknown>;
  return CURRENCIES.includes(prefs.currency as CurrencyPreference)
    && THEMES.includes(prefs.theme as ThemePreference)
    && TIMEFRAMES.includes(prefs.defaultTimeframe as TimeframePreference)
    && TABLE_DENSITIES.includes(prefs.tableDensity as TableDensity)
    && NUMBER_FORMATS.includes(prefs.numberFormat as NumberFormat)
    && MARKET_SORTS.includes(prefs.defaultSort as MarketSort)
    && LANDING_PAGES.includes(prefs.landingPage as LandingPage);
}
