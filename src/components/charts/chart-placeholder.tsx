"use client";

import { useMemo } from "react";
import { createMockLineSeries, createMockOhlcSeries } from "@/lib/mock-data/chart-series";
import { LightweightChart, type FinancialChartKind } from "./lightweight-chart";
import { useChartControls } from "./chart-controls";
import { cn } from "@/lib/utils";

export type ChartVariant = "candles" | "area" | "line" | "bars";

interface Props {
  variant?: ChartVariant;
  height?: number;
  seed?: string;
  trend?: number;
  yLabels?: string[];
  xLabels?: string[];
  className?: string;
  /** Kept for backwards compatibility; chart implementation badges are no longer shown. */
  badge?: string;
  baseValue?: number;
  formatValue?: (value: number) => string;
}

/** Backwards-compatible chart surface powered by the installed Lightweight Charts package. */
export function ChartPlaceholder({ variant = "area", height = 320, seed = "marketpulse-demo", trend = 18, className, baseValue, formatValue }: Props) {
  const controls = useChartControls();
  const kind: FinancialChartKind = controls?.kind ?? (variant === "bars" ? "histogram" : variant);
  const timeframe = controls?.timeframe ?? "30D";
  const data = useMemo(() => kind === "candles"
    ? createMockOhlcSeries(seed, timeframe, { baseValue, trendPercent: trend })
    : createMockLineSeries(seed, timeframe, { baseValue, trendPercent: trend }),
  [kind, seed, timeframe, baseValue, trend]);

  return <LightweightChart data={data} kind={kind} height={height} formatValue={formatValue} showTooltip={controls?.crosshairEnabled ?? true} ariaLabel={`${kind === "candles" ? "Candlestick" : kind === "histogram" ? "Volume" : "Price"} chart demonstration`} className={cn("w-full", className)} />;
}
