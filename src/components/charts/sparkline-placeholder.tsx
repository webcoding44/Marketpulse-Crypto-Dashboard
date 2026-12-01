"use client";

import { useMemo } from "react";
import { createMockLineSeries } from "@/lib/mock-data/chart-series";
import { cn } from "@/lib/utils";

interface Props {
  data?: number[];
  seed?: string;
  positive?: boolean;
  color?: string;
  width?: number | string;
  height?: number | string;
  fill?: boolean;
  strokeWidth?: number;
  className?: string;
}

/** Compact SVG sparkline that scales cleanly inside cards and tables. */
export function SparklinePlaceholder({ data, seed = "marketpulse-spark", positive = true, color, width, height = 32, strokeWidth = 2, className }: Props) {
  const points = useMemo(() => {
    const values = data && data.length > 1 ? data : createMockLineSeries(seed, "7D", { baseValue: 100, trendPercent: positive ? 14 : -14, points: 28 }).map((point) => point.value);
    const min = Math.min(...values);
    const spread = Math.max(...values) - min || 1;
    return values.map((value, index) => `${(index / (values.length - 1)) * 100},${28 - ((value - min) / spread) * 24}`).join(" ");
  }, [data, seed, positive]);

  const stroke = color ?? (positive ? "var(--success)" : "var(--danger)");
  return (
    <svg
      role="img"
      aria-label={positive ? "Positive price trend" : "Negative price trend"}
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      className={cn(className ? "block" : "block w-full", className)}
      style={{ height, width: typeof width === "number" ? width : width === "100%" ? "100%" : undefined }}
    >
      <polyline points={points} fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
