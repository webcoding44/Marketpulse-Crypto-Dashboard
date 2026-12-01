import Link from "next/link";

const TABS = [
  ["overview", "DeFi Overview", "/defi"],
  ["pools", "DEX Pools", "/defi/pools"],
  ["tokens", "Tokens", "/defi/tokens"],
] as const;

export function DefiTabs({ active }: { active: (typeof TABS)[number][0] }) {
  return (
    <nav aria-label="DeFi pages" className="flex gap-1 rounded-xl border border-line bg-card p-1 shadow-card">
      {TABS.map(([id, label, href]) => (
        <Link
          key={id}
          href={href}
          aria-current={active === id ? "page" : undefined}
          className={`rounded-lg px-3 py-1.5 text-[13px] font-medium ${active === id ? "bg-primary text-white" : "text-muted hover:bg-soft hover:text-ink"}`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
