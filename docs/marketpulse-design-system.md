# MarketPulse design system

## Direction

An analytical workstation for reading crypto markets. Keep the page quiet and the data precise: graphite layers, clear typography, fine dividers, and restrained color. Avoid decorative glows and repeated card lift effects.

## Palette

| Role | Token | Dark value |
| --- | --- | --- |
| Main background | `--bg-base` | `#0A0E11` |
| Sidebar and secondary background | `--bg-subtle` | `#101519` |
| Card surface | `--surface-1` | `#141A1F` |
| Elevated surface | `--surface-2` | `#1A2228` |
| Primary text | `--text-primary` | `#EDF2F4` |
| Secondary text | `--text-secondary` | `#AAB6BC` |
| Navigation accent | `--accent-primary` | `#5A9FE6` |
| Positive movement | `--positive` | `#4BC48B` |
| Negative movement | `--negative` | `#F07874` |
| Warning | `--warning` | `#E8B85E` |

The light theme uses the parallel semantic tokens in `src/app/globals.css`.

## Type and numbers

Use the shared Inter/system sans stack. Keep market values in tabular numerals, align comparable amounts to the right, and reserve monospace for addresses and technical identifiers. Use sentence case for page and section headings.

## Layout and components

- Desktop navigation rail: 272 px expanded, 76 px collapsed; compact to the icon rail at tablet widths.
- Sticky header: 68 px, with breadcrumbs and global search; mobile search opens the discover route.
- Main content: fluid width up to 1600 px, with a 12-column analytical grid at wide sizes.
- Spacing follows the existing 4 px utility scale; tables stay dense while retaining row separation and tabular values.
- Use flat, distinct graphite surfaces and fine borders. Use blue for navigation, green/red for signed movement, and amber for warnings or sample-data disclosure.
- Charts use the existing Lightweight Charts integration; tables use the shared sortable, horizontally contained data table.
- At narrow widths, stack dashboard regions, keep controls reachable, and contain wide tables inside their own scroll region.
