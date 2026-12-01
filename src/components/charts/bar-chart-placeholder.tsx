"use client";

import { useMemo } from "react";
import type { UTCTimestamp } from "lightweight-charts";
import { LightweightChart } from "./lightweight-chart";
import { useChartControls } from "./chart-controls";

interface Props {
  data: number[];
  labels?: string[];
  height?: number;
  color?: string;
  signed?: boolean;
  className?: string;
}

const DEMO_END = 1_735_689_600;

export function BarChartPlaceholder({ data, height = 160, color = "var(--primary)", className }: Props) {
  const controls = useChartControls();
  const points = useMemo(() => {
    const validData = data.length > 0 ? data : [0];
    const interval = controls?.timeframe === "1H" ? 60 : controls?.timeframe === "24H" ? 1_800 : controls?.timeframe === "7D" ? 10_800 : controls?.timeframe === "1Y" ? 604_800 : 86_400;
    return validData.map((value, index) => ({ time: Math.round(DEMO_END - (validData.length - index - 1) * interval) as UTCTimestamp, value }));
  }, [data, controls?.timeframe]);
  return <LightweightChart data={points} kind="histogram" height={height} color={color} showTooltip ariaLabel="Market volume histogram demonstration" className={className} />;
}
