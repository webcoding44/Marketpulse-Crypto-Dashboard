CREATE TABLE "user_preferences" (
	"user_id" text PRIMARY KEY NOT NULL,
	"preferred_currency" text DEFAULT 'USD' NOT NULL,
	"preferred_theme" text DEFAULT 'light' NOT NULL,
	"preferred_timeframe" text DEFAULT '24H' NOT NULL,
	"table_density" text DEFAULT 'comfortable' NOT NULL,
	"default_sort" text DEFAULT 'market_cap_desc' NOT NULL,
	"preferred_landing_page" text DEFAULT '/dashboard' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
