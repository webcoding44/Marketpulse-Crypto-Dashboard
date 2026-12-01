"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, BarChart3, Gem, Layers3 } from "lucide-react";
import type { RwaAssetType } from "@/lib/coingecko/rwa-types";
import { formatPrice, usdCompact } from "@/lib/utils";

export function ChangeCell({ value, label }: { value?: number | null; label?: string }) {
  if (value == null || !Number.isFinite(value)) return <span className="text-muted" title="No data available">—</span>;
  const positive = value >= 0;
  const Icon = positive ? ArrowUpRight : ArrowDownRight;
  return <span className={`inline-flex items-center justify-end gap-1 tabular-nums ${positive ? "text-success" : "text-danger"}`} title={label}>
    <Icon aria-hidden="true" className="size-3.5" />{value > 0 ? "+" : ""}{value.toFixed(2)}%
  </span>;
}

export function PriceCell({ value, compact = false }: { value?: number | null; compact?: boolean }) {
  if (value == null || !Number.isFinite(value)) return <span className="text-muted" title="No data available">N/A</span>;
  if (compact && value === 0) return <span className="text-muted" title="No data available">N/A</span>;
  return <span className="tabular-nums">{compact ? usdCompact(value) : formatPrice(value)}</span>;
}

export function AssetCell({ name, symbol, image, href, rank }: { name: string; symbol: string; image?: string | null; href?: string; rank?: number | string }) {
  const [failed, setFailed] = useState(false);
  const identity = <>
    {image && !failed ? <Image src={image} alt="" width={36} height={36} unoptimized onError={() => setFailed(true)} className="size-9 shrink-0 rounded-full border border-line object-cover" /> : <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary-soft text-[11px] font-semibold uppercase text-primary">{symbol.slice(0, 3)}</span>}
    <span className="min-w-0"><span className="block max-w-[220px] truncate font-semibold text-ink">{name}</span><span className="block text-xs uppercase text-muted">{symbol}</span></span>
  </>;
  return <span className="flex min-w-0 items-center gap-3" title={name}>
    {rank !== undefined && <span className="w-7 shrink-0 text-right text-xs tabular-nums text-muted">{rank}</span>}
    {href ? <Link href={href} className="flex min-w-0 items-center gap-3">{identity}</Link> : <span className="flex min-w-0 items-center gap-3">{identity}</span>}
  </span>;
}

export function TypeBadge({ type }: { type: RwaAssetType }) {
  const config = {
    stock: { label: "Stock", Icon: BarChart3, tone: "text-sky-700 bg-sky-500/10 border-sky-400/20 dark:text-sky-300" },
    etf: { label: "ETF", Icon: Layers3, tone: "text-violet-700 bg-violet-500/10 border-violet-400/20 dark:text-violet-300" },
    commodity: { label: "Commodity", Icon: Gem, tone: "text-amber-800 bg-amber-500/10 border-amber-400/20 dark:text-amber-200" },
  }[type];
  const Icon = config.Icon;
  return <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium ${config.tone}`}><Icon aria-hidden="true" className="size-3" />{config.label}</span>;
}
