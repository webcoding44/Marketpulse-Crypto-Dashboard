import Link from "next/link";

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <span
      className="logo-mark inline-flex shrink-0 items-center justify-center rounded-xl text-[var(--inverse-text)] shadow-[0_4px_12px_var(--focus-ring)]"
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none">
        <path d="M4 18h16M6.5 15v-4M11.5 15V7M16.5 15V4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <path d="m5 8 5-3 4 2 5-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5" aria-label="MarketPulse home" title={compact ? "MarketPulse" : undefined}>
      <LogoMark />
      {!compact && <span className="text-[17px] font-bold tracking-tight text-ink">
        Market<span className="text-primary">Pulse</span>
      </span>}
    </Link>
  );
}
