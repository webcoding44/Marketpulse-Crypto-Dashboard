import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const userPreferences = pgTable("user_preferences", {
  userId: text("user_id").primaryKey(),
  preferredCurrency: text("preferred_currency").notNull().default("USD"),
  preferredTheme: text("preferred_theme").notNull().default("system"),
  preferredTimeframe: text("preferred_timeframe").notNull().default("24H"),
  tableDensity: text("table_density").notNull().default("comfortable"),
  numberFormat: text("number_format").notNull().default("compact"),
  defaultSort: text("default_sort").notNull().default("market_cap_desc"),
  preferredLandingPage: text("preferred_landing_page").notNull().default("/dashboard"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
