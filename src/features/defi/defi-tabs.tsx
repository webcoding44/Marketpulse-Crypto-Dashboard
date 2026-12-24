import Link from "next/link";

const TABS = [
  ["overview", "DeFi Overview", "/defi"],
  ["pools", "DEX Pools", "/defi/pools"],
  ["tokens", "Tokens", "/defi/tokens"],
] as const;

export function DefiTabs({ active }: { active: (typeof TABS)[number][0] }) {
  return (
    <nav aria-label="DeFi pages" className={active === "overview" ? "market-view-tabs no-scrollbar -mx-4 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0" : "flex gap-1 rounded-xl border border-line bg-card p-1 shadow-card"}>
      {TABS.map(([id, label, href]) => (
        <Link
          key={id}
          href={href}
          aria-current={active === id ? "page" : undefined}
          className={active === "overview"
            ? `mp-market-tab inline-flex min-h-11 items-center whitespace-nowrap border-b-2 border-transparent px-3 text-[13px] font-medium transition-colors duration-200 ${active === id ? "text-primary" : "text-muted hover:text-ink"}`
            : `rounded-lg px-3 py-1.5 text-[13px] font-medium ${active === id ? "bg-primary text-inverse" : "text-muted hover:bg-soft hover:text-ink"}`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
