# MarketPulse workspace design system

## Product direction

MarketPulse is a crypto market reading desk. The main workspace uses a dark graphite base, hard-edged market tables, compact metadata, and a single steel-blue navigation accent. Numbers establish hierarchy; green and red only communicate reported market movement. Avoid repeated identical cards, decorative gradients, and hover lift on every surface.

The left navigation rail is preserved independently. Workspace token overrides live under `.market-workspace`, which is a sibling to the sidebar; root/sidebar tokens and `.sidebar-*` rules remain unchanged.

## Scoped palette

| Role | Workspace token | Dark | Light |
| --- | --- | --- | --- |
| Canvas | `--app` | `#0B1115` | `#F1F4F5` |
| Main surface | `--card` | `#121A20` | `#FFFFFF` |
| Raised surface | `--soft` | `#19242B` | `#E9EEF0` |
| Divider | `--line` | `rgb(177 198 207 / 12%)` | `rgb(37 54 62 / 14%)` |
| Primary text | `--ink` | `#EAF0F2` | `#19262C` |
| Supporting text | `--muted` | `#9AABB3` | `#586970` |
| Navigation accent | `--primary` | `#6BA9E2` | `#2D6F9F` |
| Positive / negative | `--positive`, `--negative` | Existing semantic market colors | Existing semantic market colors |

These tokens override legacy semantic aliases only inside the right-side app canvas. The sidebar uses the root tokens. Default theme is dark; users can still switch themes.

## Typography and data

Use the existing Inter/system sans stack. Use sentence case for headings, compact metadata for dense financial views, and tabular lining numerals for prices, percentages, ranks, and volumes. Right-align comparable numeric columns. Technical addresses may use a monospace face.

## Layout and component architecture

- The fixed sidebar and its existing mobile drawer behavior remain outside the workspace skin.
- The top bar holds breadcrumbs and global search in one compact row.
- Section navigation uses a quiet underline state instead of a raised segmented pill.
- Shared `Card`, `CardHeader`, `PageHeader`, and `DataTable` components set the visual baseline for markets, exchanges, derivatives, DeFi, NFTs, RWA, help, and discovery routes.
- Overview follows the information flow: market tape → chart desk → leaders → asset table → movers → sectors and venues → on-chain and broad assets.
- Market metrics are grouped in one tape; chart and market composition sit in a two-column analytical desk; category composition, venue tables, ranking lists, and RWA rows use data-specific layouts.
- Existing CoinGecko services, cache policies, response types, and calculations remain the source of truth.
- At tablet widths the chart desk and venue areas stack. At mobile widths the metric tape, assets, mover lists, and broad-market sections reflow to one or two columns. Wide tables remain contained in their own scroll region.

## Interaction and accessibility

Use Lucide icons with a consistent 16–18px stroke treatment. Keep controls keyboard reachable with visible focus, preserve search shortcut and drawer focus behavior, and use row highlighting rather than layout-shifting animation. Global reduced-motion rules disable transitions and animation. Loading, empty, and provider error states continue to use the existing shared components.
