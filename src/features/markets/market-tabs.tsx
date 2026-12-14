import Link from "next/link";
import type { MoverDuration } from "@/lib/coingecko/market-types";

const TABS = [
  ["all", "All Coins"], ["trending", "Trending"], ["gainers", "Gainers & Losers"], ["categories", "Categories"],
] as const;

export function MarketTabs({ active }: { active: string }) {
  return (
    <nav aria-label="Market views" className="market-view-tabs no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div className="mp-market-tabs flex w-max items-center gap-1 border-b border-line">
        {TABS.map(([id, label]) => {
          const selected = id === "gainers" ? active === "gainers" || active === "losers" : active === id;
          const href = id === "all" ? "/markets" : `/markets?tab=${id}`;
          return <Link key={id} href={href} aria-current={selected ? "page" : undefined} className={`mp-market-tab inline-flex min-h-11 items-center whitespace-nowrap border-b-2 border-transparent px-3 text-[13px] font-medium transition-colors duration-200 ${selected ? "text-primary" : "text-muted hover:text-ink"}`}>{label}</Link>;
        })}
      </div>
    </nav>
  );
}

export function GainerLoserTabs({ active, duration }: { active: "gainers" | "losers"; duration?: MoverDuration }) {
  return (
    <nav aria-label="Market performance" className="flex items-center gap-1">
      {([["gainers", "Top Gainers"], ["losers", "Top Losers"]] as const).map(([id, label]) => (
        <Link key={id} href={`/markets?tab=${id}${duration ? `&duration=${duration}` : ""}`} aria-current={active === id ? "page" : undefined} className={`mp-performance-tab inline-flex min-h-10 items-center rounded-md border border-transparent px-3 text-[13px] font-medium transition-colors duration-150 ${active === id ? "border-line bg-soft text-ink" : "text-muted hover:bg-soft hover:text-ink"}`}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
