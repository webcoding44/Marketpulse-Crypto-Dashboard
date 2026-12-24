"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  AreaSeries, CandlestickSeries, ColorType, CrosshairMode, HistogramSeries,
  LineSeries, createChart,
  type IChartApi, type ISeriesApi, type MouseEventParams, type SeriesType, type Time,
} from "lightweight-charts";
import { createMockMarketCapSeries, type MockChartPoint, type MockOhlcPoint } from "@/lib/mock-data/chart-series";
import { cn } from "@/lib/utils";

export type FinancialChartKind = "area" | "line" | "candles" | "histogram";
export type FinancialChartData = readonly MockChartPoint[] | readonly MockOhlcPoint[];

interface Props {
  data: FinancialChartData;
  kind?: FinancialChartKind;
  height?: number;
  color?: string;
  formatValue?: (value: number) => string;
  showScales?: boolean;
  showTooltip?: boolean;
  width?: number | string;
  className?: string;
  ariaLabel?: string;
  locale?: string;
}

interface HoverValue { label: string; value: string; left: number; top: number }

function palette(host: HTMLElement) {
  const css = getComputedStyle(host);
  const read = (token: string) => css.getPropertyValue(token).trim();
  return {
    // Lightweight Charts paints to canvas and cannot resolve CSS var() values.
    // Read the concrete tokens here rather than aliases like --surface, which
    // can return the literal string "var(--surface-1)" and trigger its own
    // light/dark fallback palette.
    card: read("--surface-1"),
    ink: read("--text-secondary"),
    line: read("--border-default"),
    primary: read("--accent-primary"),
    success: read("--positive"),
    danger: read("--negative"),
  };
}

function resolveColor(host: HTMLElement, color: string) {
  const css = getComputedStyle(host);
  let resolved = color.trim();
  for (let depth = 0; depth < 8; depth += 1) {
    const variable = resolved.match(/^var\((--[\w-]+)(?:,\s*([^)]+))?\)$/);
    if (!variable) break;
    resolved = css.getPropertyValue(variable[1]).trim() || variable[2]?.trim() || resolved;
  }
  return resolved;
}

function formatTime(time: Time, locale: string) {
  if (typeof time === "number") return new Date(time * 1000).toLocaleString(locale, { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  if (typeof time === "string") return time;
  return new Date(Date.UTC(time.year, time.month - 1, time.day)).toLocaleDateString(locale, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

function formatAxisTime(time: Time, locale: string) {
  if (typeof time === "string") {
    const parsed = new Date(`${time}T00:00:00Z`);
    return Number.isNaN(parsed.valueOf()) ? time : parsed.toLocaleDateString(locale, { month: "short", day: "numeric", timeZone: "UTC" });
  }
  const date = typeof time === "number" ? new Date(time * 1000) : new Date(Date.UTC(time.year, time.month - 1, time.day));
  return date.toLocaleDateString(locale, { month: "short", day: "numeric", timeZone: "UTC" });
}

const defaultFormat = (value: number) => new Intl.NumberFormat("en-US", { notation: Math.abs(value) >= 1_000_000 ? "compact" : "standard", maximumFractionDigits: Math.abs(value) < 1 ? 6 : 2 }).format(value);
const formatMarketCap = (value: number) => `$${(value / 1e12).toFixed(2)}T`;
const getChartValue = (point: MockChartPoint | MockOhlcPoint): number =>
  "close" in point ? (point as MockOhlcPoint).close : (point as MockChartPoint).value;

/** Client-only TradingView Lightweight Charts v5 adapter with theme, resize and crosshair handling. */
export function LightweightChart({
  data,
  kind = "area",
  height = 280,
  color,
  formatValue = defaultFormat,
  showScales = true,
  showTooltip = true,
  width,
  className,
  ariaLabel = "Interactive financial chart",
  locale = "en-US",
}: Props) {
  const { resolvedTheme } = useTheme();
  const descriptionId = useId();
  const hostRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<SeriesType, Time> | null>(null);
  const [hover, setHover] = useState<HoverValue | null>(null);
  const firstPoint = data[0];
  const lastPoint = data.at(-1);
  const firstValue = firstPoint ? getChartValue(firstPoint) : null;
  const lastValue = lastPoint ? getChartValue(lastPoint) : null;
  const movement = firstValue !== null && lastValue !== null && firstValue !== 0 ? ((lastValue / firstValue) - 1) * 100 : null;
  const description = data.length > 1 && firstValue !== null && lastValue !== null
    ? `${data.length} observations; first value ${formatValue(firstValue)}, latest value ${formatValue(lastValue)}${movement === null ? "" : `, net change ${movement > 0 ? "+" : ""}${movement.toFixed(2)} percent`}.`
    : data.length ? `Latest value ${formatValue(lastValue ?? 0)}.` : "No chart data is available.";

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const colors = palette(host);
    const chart = createChart(host, {
      width: Math.max(host.clientWidth, 1),
      height,
      autoSize: false,
      layout: { background: { type: ColorType.Solid, color: colors.card }, textColor: colors.ink, attributionLogo: false },
      grid: { vertLines: { color: showScales ? colors.line : "transparent", style: 2 }, horzLines: { color: showScales ? colors.line : "transparent", style: 2 } },
      rightPriceScale: { visible: showScales, borderVisible: false, scaleMargins: { top: 0.12, bottom: 0.12 } },
      leftPriceScale: { visible: false, borderVisible: false },
      timeScale: { visible: showScales, borderVisible: false, timeVisible: true, secondsVisible: false, rightOffset: 1, minBarSpacing: 2, tickMarkFormatter: (time: Time) => formatAxisTime(time, locale) },
      crosshair: {
        mode: showTooltip ? CrosshairMode.Normal : CrosshairMode.Hidden,
        vertLine: { color: colors.primary, width: 1, style: 2, labelBackgroundColor: colors.primary },
        horzLine: { color: colors.primary, width: 1, style: 2, labelBackgroundColor: colors.primary },
      },
      handleScroll: showScales,
      handleScale: showScales,
      localization: { locale, priceFormatter: formatValue },
    });

    let series: ISeriesApi<SeriesType, Time>;
    const seriesColor = color ? resolveColor(host, color) : colors.primary;
    if (kind === "candles") {
      series = chart.addSeries(CandlestickSeries, { upColor: colors.success, downColor: colors.danger, borderVisible: false, wickUpColor: colors.success, wickDownColor: colors.danger, priceLineVisible: true });
    } else if (kind === "line") {
      series = chart.addSeries(LineSeries, { color: seriesColor, lineWidth: 2, crosshairMarkerRadius: 3, priceLineVisible: true, lastPriceAnimation: 0 });
    } else if (kind === "histogram") {
      series = chart.addSeries(HistogramSeries, { color: seriesColor, priceLineVisible: false, priceFormat: { type: "volume" } });
    } else {
      series = chart.addSeries(AreaSeries, { lineColor: seriesColor, topColor: `${seriesColor}22`, bottomColor: `${seriesColor}00`, lineWidth: 2, crosshairMarkerRadius: 3, priceLineVisible: true, lastPriceAnimation: 0 });
    }

    chartRef.current = chart;
    seriesRef.current = series;

    const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver((entries) => {
      const width = Math.floor(entries[0]?.contentRect.width ?? host.clientWidth);
      if (width > 0) chart.applyOptions({ width });
    });
    resizeObserver?.observe(host);

    const onCrosshairMove = (event: MouseEventParams<Time>) => {
      if (!showTooltip || !event.point || event.time === undefined || event.point.x < 0 || event.point.y < 0) {
        setHover(null);
        return;
      }
      const item = event.seriesData.get(series);
      if (!item || !("value" in item) && !("close" in item)) {
        setHover(null);
        return;
      }
      const value = "close" in item ? item.close : item.value;
      setHover({
        label: formatTime(event.time, locale),
        value: formatValue(value),
        left: Math.max(8, Math.min(event.point.x + 12, host.clientWidth - 176)),
        top: Math.max(8, Math.min(event.point.y + 12, height - 58)),
      });
    };
    chart.subscribeCrosshairMove(onCrosshairMove);

    return () => {
      resizeObserver?.disconnect();
      chart.unsubscribeCrosshairMove(onCrosshairMove);
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [kind, height, showScales, showTooltip, color, formatValue, locale]);

  useEffect(() => {
    const chart = chartRef.current;
    const series = seriesRef.current;
    const host = hostRef.current;
    if (!chart || !series || !host) return;
    const colors = palette(host);
    chart.applyOptions({
      layout: { background: { type: ColorType.Solid, color: colors.card }, textColor: colors.ink },
      grid: { vertLines: { color: showScales ? colors.line : "transparent", style: 2 }, horzLines: { color: showScales ? colors.line : "transparent", style: 2 } },
      crosshair: { vertLine: { color: colors.primary, labelBackgroundColor: colors.primary }, horzLine: { color: colors.primary, labelBackgroundColor: colors.primary } },
      localization: { locale, priceFormatter: formatValue },
    });
    const seriesColor = color ? resolveColor(host, color) : colors.primary;
    if (kind === "candles") series.applyOptions({ upColor: colors.success, downColor: colors.danger, wickUpColor: colors.success, wickDownColor: colors.danger } as never);
    else if (kind === "area") series.applyOptions({ lineColor: seriesColor, topColor: `${seriesColor}22`, bottomColor: `${seriesColor}00` } as never);
    else if (kind === "line" || kind === "histogram") series.applyOptions({ color: seriesColor } as never);
  }, [resolvedTheme, kind, color, formatValue, showScales, locale]);

  useEffect(() => {
    const series = seriesRef.current;
    const chart = chartRef.current;
    if (!series || !chart || data.length === 0) return;
    series.setData(data as never[]);
    chart.timeScale().fitContent();
  }, [data, kind]);

  return (
    <div ref={hostRef} role="group" aria-label={ariaLabel} aria-describedby={descriptionId} className={cn("mp-chart-host relative overflow-hidden rounded-lg", data.length > 0 && "mp-chart-enter", className)} style={{ height, width }}>
      <span id={descriptionId} className="sr-only">{description}</span>
      {showTooltip && hover && <div aria-hidden className="mp-chart-tooltip pointer-events-none absolute z-10 rounded-lg border border-line bg-card/95 px-3 py-2 shadow-card" style={{ left: hover.left, top: hover.top, maxWidth: 164 }}>
        <div className="text-[10px] text-muted">{hover.label}</div><div className="mt-0.5 text-xs font-semibold tabular-nums text-ink">{hover.value}</div>
      </div>}
      {showTooltip && <a href="https://www.tradingview.com/lightweight-charts/" target="_blank" rel="noreferrer" className="absolute bottom-0.5 right-1 z-10 rounded bg-card/85 px-1 text-[8px] text-muted/80 hover:text-primary">Lightweight Charts</a>}
    </div>
  );
}

export function CryptoSparkline({ data, positive = true, width, height = 32, className }: { data: readonly MockChartPoint[]; positive?: boolean; width?: number | string; height?: number; className?: string }) {
  const tint = positive ? "var(--success)" : "var(--danger)";
  return <LightweightChart data={data} kind="line" height={height} width={width} color={tint} showScales={false} showTooltip={false} ariaLabel="Cryptocurrency price sparkline" className={className} />;
}

export function MarketCapChart({ timeframe = "30D", height = 226, kind = "area", className }: { timeframe?: string; height?: number; kind?: "area" | "line"; className?: string }) {
  const data = createMockMarketCapSeries(timeframe);
  return <LightweightChart data={data} kind={kind} height={height} formatValue={formatMarketCap} ariaLabel={`Global cryptocurrency market capitalization, ${timeframe} demonstration chart`} className={className} />;
}

export function CryptoPriceChart(props: Omit<Props, "kind"> & { kind?: "area" | "line" }) {
  return <LightweightChart {...props} kind={props.kind ?? "area"} />;
}

export function CandlestickChart(props: Omit<Props, "kind">) {
  return <LightweightChart {...props} kind="candles" />;
}

