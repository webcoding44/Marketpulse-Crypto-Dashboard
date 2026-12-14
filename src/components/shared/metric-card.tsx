import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { SparklinePlaceholder } from "@/components/charts/sparkline-placeholder";
import { PriceChangeIndicator } from "./price-change-indicator";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  value: ReactNode;
  change?: number;
  changeLabel?: string;
  icon?: ReactNode;
  hint?: string;
  sparkSeed?: string;
  className?: string;
  tone?: "blue" | "green" | "purple" | "orange" | "pink" | "teal";
}

function toneForLabel(label: string): NonNullable<Props["tone"]> {
  const name = label.toLowerCase();
  if (name.includes("volume") || name.includes("sales")) return "green";
  if (name.includes("ethereum") && name.includes("dominance")) return "orange";
  if (name.includes("open interest") || name.includes("bitcoin dominance")) return "purple";
  if (name.includes("funding") || name.includes("tokenized") || name.includes("liquidation")) return "orange";
  if (name.includes("holder") || name.includes("customer")) return "pink";
  if (name.includes("value locked") || name.includes("tvl") || name.includes("tracked") || name.includes("pool")) return "teal";
  return "blue";
}

export function MetricCard({ label, value, change, changeLabel = "24h", icon, hint, sparkSeed, className, tone }: Props) {
  const selectedTone = tone ?? toneForLabel(label);
  const iconTone: Record<NonNullable<Props["tone"]>, string> = {
    blue: "bg-primary-soft text-primary",
    green: "bg-success-soft text-success",
    purple: "bg-accent-soft text-accent",
    orange: "bg-warning-soft text-warning",
    pink: "bg-danger-soft text-danger",
    teal: "bg-info-soft text-info",
  };
  return (
    <Card data-tone={selectedTone} className={cn("metric-card-color group relative flex min-h-[140px] flex-col justify-between gap-3 overflow-hidden p-4 transition-colors duration-150 hover:border-border-default sm:p-5", className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-medium text-muted">{label}</span>
        {icon && <span aria-hidden="true" className={cn("mp-metric-icon flex size-7 shrink-0 items-center justify-center rounded-md border border-line [&_svg]:size-4", iconTone[selectedTone])}>{icon}</span>}
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-[23px] font-semibold leading-none tracking-tight text-ink tabular-nums">{value}</div>
          <div className="mt-2.5 flex min-h-4 items-center gap-1.5 text-xs text-muted">
            {change !== undefined && <PriceChangeIndicator value={change} variant="text" />}
            {(changeLabel || hint) && <span className="truncate">{hint ?? changeLabel}</span>}
          </div>
        </div>
        {sparkSeed && <SparklinePlaceholder seed={sparkSeed} positive={(change ?? 1) >= 0} width={72} height={32} className="relative shrink-0 opacity-80 transition-opacity group-hover:opacity-100" />}
      </div>
    </Card>
  );
}
