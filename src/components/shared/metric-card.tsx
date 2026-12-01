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
  return (
    <Card data-tone={selectedTone} className={cn("metric-card-color group relative flex flex-col justify-between gap-3 overflow-hidden border-transparent p-5 text-white shadow-[0_10px_24px_rgba(20,38,90,.12)] transition duration-200 hover:-translate-y-0.5 hover:shadow-pop", className)}>
      <span aria-hidden className="pointer-events-none absolute -right-8 -top-12 size-36 rounded-full border border-white/10 bg-white/[0.04] transition-transform duration-300 group-hover:scale-110" />
      <div className="flex items-center justify-between gap-2">
        <span className="relative text-[13px] font-medium text-white/80">{label}</span>
        {icon && <span className="relative flex size-9 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white shadow-sm [&_svg]:size-4">{icon}</span>}
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-[24px] font-semibold leading-none tracking-tight text-white tabular-nums">{value}</div>
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-white/70">
            {change !== undefined && <PriceChangeIndicator value={change} className="border border-white/15 !bg-white/15 !text-white" />}
            {(changeLabel || hint) && <span className="truncate">{hint ?? changeLabel}</span>}
          </div>
        </div>
        {sparkSeed && <SparklinePlaceholder seed={sparkSeed} positive={(change ?? 1) >= 0} color="var(--inverse-text)" width={78} height={38} className="relative shrink-0 opacity-85 transition-opacity group-hover:opacity-100" />}
      </div>
    </Card>
  );
}
