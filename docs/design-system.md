# MarketPulse design system

## Audit snapshot

- **App:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4 utilities with global CSS variables; a small amount of CSS Modules is used for authentication.
- **Data and state:** server components use local feature services and API routes; interactive explorers use client state and URL query parameters. Existing CoinGecko services, route handlers, and query behavior remain the source of market data.
- **Charts and icons:** TradingView Lightweight Charts 5 and Lucide React.
- **Shared UI:** `components/ui` provides cards, buttons, tabs, dropdowns, empty states, pagination, skeletons, switches, and tooltips. `components/shared` provides metric cards, data tables, search/filter controls, logos, and change indicators. `components/layout` provides the app shell, sidebar, header, breadcrumbs, section tabs, and page header.
- **Theme:** `next-themes` supports Light, Dark, and System. The account appearance setting persists user preference; system mode follows `prefers-color-scheme`.

### Route inventory

The shared application shell is used by the routes below unless otherwise noted.

| Area | Routes |
| --- | --- |
| Entry and account | `/`, `/auth/sign-in`, `/auth/create-account` |
| Overview | `/dashboard` |
| Markets | `/markets`, `/markets/categories`, `/markets/coins`, `/markets/compare`, `/markets/derivatives`, `/markets/exchanges`, `/markets/exchanges/[id]`, `/markets/gainers`, `/markets/losers`, `/markets/new`, `/markets/stablecoins`, `/markets/trending`, `/coins/[id]` |
| Exchanges | `/exchanges`, `/exchanges/top`, `/exchanges/[id]`, `/exchanges/[id]/pairs` |
| Derivatives | `/derivatives`, `/derivatives/exchanges`, `/derivatives/exchanges/[id]`, `/derivatives/futures` |
| DeFi and on-chain | `/defi`, `/defi/dex`, `/defi/networks`, `/defi/pools`, `/defi/pools/[id]`, `/defi/pools/new`, `/defi/pools/trending`, `/defi/screener`, `/defi/tokens`, `/defi/tokens/[id]`, `/defi/tokens/[id]/holders`, `/defi/transactions` |
| NFTs | `/nfts`, `/nfts/[id]`, `/nfts/collections`, `/nfts/top`, `/nfts/trending` |
| Real-world assets | `/rwa`, `/rwa/[id]`, `/rwa/stocks`, `/rwa/commodities`, `/rwa/etfs` |
| Treasury | `/treasury`, `/treasury/[id]`, `/treasury/companies`, `/treasury/governments` |
| Wallet explorer | `/wallet-explorer`, `/wallet-explorer/holdings`, `/wallet-explorer/pnl`, `/wallet-explorer/transactions`, `/wallet-explorer/transfers` |
| Discover and help | `/discover`, `/discover/categories`, `/discover/coins`, `/discover/exchanges`, `/discover/pools`, `/discover/tokens`, `/help` |
| Portfolio | `/portfolio/[[...path]]` |

## Tokens

Tokens live in `src/app/globals.css`. Existing aliases (`--background`, `--surface`, `--card`, `--ink`, `--muted`, `--line`, `--primary`, and semantic aliases) are retained so existing feature views use the same palette without route or data changes.

### Dark (default)

| Token | Value | Use |
| --- | --- | --- |
| `--bg-base` | `#070A12` | App canvas |
| `--bg-subtle` | `#0B1020` | Secondary page layer |
| `--surface-1` | `#0F1527` | Cards and controls |
| `--surface-2` | `#141B31` | Elevated controls and selected surfaces |
| `--surface-3` | `#1A2340` | Highest surface layer |
| `--border-subtle` | white at 6% | Dividers and card borders |
| `--border-default` | white at 10% | Interactive and hover borders |
| `--border-strong` | white at 16% | Strong separation |
| `--text-primary` | `#E8ECF8` | Main content |
| `--text-secondary` | `#9AA4C0` | Supporting content |
| `--text-tertiary` | `#7D88A5` | Quiet labels |
| `--accent-primary` | `#6366F1` | Primary actions and selected states |
| `--accent-hover` | `#818CF8` | Accent hover/focus |
| `--accent-soft` | accent at 14% | Selected backgrounds |
| `--positive` | `#22C55E` | Positive changes |
| `--negative` | `#EF4444` | Negative changes |
| `--warning` | `#F59E0B` | Warnings |
| `--info` | `#38BDF8` | Informational states |

Semantic soft fills use 12% alpha in dark mode. Borders and card highlights stay low contrast; large KPI cards do not use saturated gradients.

### Light

The `.light` theme uses a `#F6F7FB` canvas, white primary surfaces, cool slate borders (`#E2E7F0`), deep ink (`#172033`), and indigo `#4F46E5`. Positive, negative, and warning colors darken for contrast on light surfaces. Light, Dark, and System selection stays in the existing account appearance menu.

### Type, shape, and motion

- UI typography uses the existing system stack with Inter first and system fallbacks. Numeric values use tabular figures.
- Display 32/40, page title 28/36, section title 20/28, subsection 16/24, body 14/20, small 12/16, and label 11/16 with uppercase tracking.
- Surface radii use 12px by default, 8px for controls, 16px for large containers, and full rounding for avatars/pills.
- Spacing follows a 4px rhythm; app content is capped at 1440px with 16/24/32px responsive gutters.
- The sidebar becomes an icon rail on tablet widths (768–1279px), can be collapsed by the user, and becomes a drawer on small screens.
- Transitions use 150–200ms ease-out; reduced-motion preferences disable animation and transitions.

## Shared component conventions

- Use `Card` for bounded surface groups and `MetricCard` for calm, reusable KPI blocks.
- Use `DataTable` for semantic tables with scoped headers, sortable `aria-sort`, responsive column visibility, and optional sticky leading columns.
- Use `PriceChangeIndicator` for signed changes with a directional caret; direction is conveyed by both icon and color.
- Use existing `formatPrice`, `usdCompact`, `formatNumber`, and `formatPct` utilities instead of per-page number formatting where practical.
- Use the chart wrapper in `components/charts` so canvas background, grid, axes, and semantic colors follow the active theme.

## Scope and assumptions

- This is a visual and presentational pass. Existing data contracts, API requests, URL state, sorting, pagination, and filters are not intentionally changed.
- The app combines live CoinGecko-backed routes with illustrative local datasets in some sections. The global footer labels sample data only in non-production builds; page attribution remains owned by each feature.
- Market-cap and sparkline columns are shown only in the RWA view because those fields already exist in its market response.
