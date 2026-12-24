"use client";

import { useMemo, useState } from "react";
import type { UTCTimestamp } from "lightweight-charts";
import { LightweightChart } from "@/components/charts/lightweight-chart";

type Point = { time: UTCTimestamp; value: number };
const PERIODS = [{ label: "7D", days: 7 }, { label: "30D", days: 30 }, { label: "90D", days: 90 }, { label: "1Y", days: 365 }] as const;
const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: value < 1 ? 4 : 0 }).format(value);

export function BitcoinPriceChart({ points }: { points: Point[] }) {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>(PERIODS[1]);
  const visible = useMemo(() => {
    const cutoff = (points.at(-1)?.time ?? 0) - period.days * 86400;
    return points.filter((point) => point.time >= cutoff);
  }, [points, period]);
  const change = visible.length > 1 ? ((visible.at(-1)!.value / visible[0].value) - 1) * 100 : null;
  return <div>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <div><div className="text-2xl font-semibold tabular-nums tracking-tight text-ink">{visible.length ? money(visible.at(-1)!.value) : "—"}</div><div className="mt-1 text-xs text-muted">Bitcoin price in USD{change === null ? "" : <span className={`ml-2 font-semibold ${change >= 0 ? "text-success" : "text-danger"}`}>{change >= 0 ? "+" : ""}{change.toFixed(2)}% selected period</span>}</div></div>
      <div className="flex rounded-xl bg-soft p-1" role="group" aria-label="Bitcoin chart timeframe">
        {PERIODS.map((item) => <button type="button" key={item.label} aria-pressed={period.label === item.label} onClick={() => setPeriod(item)} className={`min-h-11 min-w-11 rounded-lg px-2.5 text-[11px] font-semibold ${period.label === item.label ? "bg-card text-primary shadow-card" : "text-muted hover:text-ink"}`}>{item.label}</button>)}
      </div>
    </div>
    {visible.length > 1 ? <LightweightChart data={visible} height={300} formatValue={money} locale="en-US" ariaLabel={`Bitcoin price history for ${period.label}`} color="var(--brand-blue)" /> : <div className="flex h-[300px] items-center justify-center rounded-lg bg-soft/60 text-sm text-muted">Bitcoin price history is unavailable for this period.</div>}
  </div>;
}
