"use client";

import { useState } from "react";
import { BarChart3, CandlestickChart, Crosshair, LineChart } from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useChartControls } from "./chart-controls";

export type ChartType = "candles" | "line" | "area";

interface Props {
  type?: ChartType;
  onTypeChange?: (t: ChartType) => void;
  showTools?: boolean;
  className?: string;
}

const btn = "inline-flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-soft hover:text-ink [&_svg]:size-4";

/** Chart toolbar shell. All buttons are UI placeholders until a charting widget is wired in. */
export function ChartToolbar({ type, onTypeChange, showTools = false, className }: Props) {
  const [internal, setInternal] = useState<ChartType>("candles");
  const controls = useChartControls();
  const active = type ?? internal;
  const set = (t: ChartType) => {
    setInternal(t);
    onTypeChange?.(t);
  };
  const types: { id: ChartType; icon: typeof LineChart; label: string }[] = [
    { id: "candles", icon: CandlestickChart, label: "Candlesticks" },
    { id: "line", icon: LineChart, label: "Line" },
    { id: "area", icon: BarChart3, label: "Area" },
  ];
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className="flex items-center gap-0.5 rounded-xl border border-line bg-soft p-0.5">
        {types.map((t) => (
          <Tooltip key={t.id} content={t.label} side="bottom">
            <button type="button" aria-label={t.label} aria-pressed={active === t.id} onClick={() => set(t.id)} className={cn(btn, active === t.id && "bg-card text-primary shadow-card hover:text-primary")}>
              <t.icon />
            </button>
          </Tooltip>
        ))}
      </div>
      {showTools && controls && <Tooltip content="Crosshair" side="bottom">
        <button type="button" aria-label="Toggle chart crosshair" aria-pressed={controls.crosshairEnabled} onClick={() => controls.setCrosshairEnabled((enabled) => !enabled)} className={cn(btn, controls.crosshairEnabled && "bg-primary-soft text-primary")}>
          <Crosshair />
        </button>
      </Tooltip>}
    </div>
  );
}
