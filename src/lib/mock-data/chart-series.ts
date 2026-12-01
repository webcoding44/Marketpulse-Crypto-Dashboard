import type { UTCTimestamp } from "lightweight-charts";

export type ChartTimeframe = "1H" | "24H" | "7D" | "1M" | "30D" | "3M" | "90D" | "1Y" | "3Y" | "ALL";
export interface MockChartPoint { time: UTCTimestamp; value: number }
export interface MockOhlcPoint extends MockChartPoint { open: number; high: number; low: number; close: number }

// Fixed reference time keeps all demo charts deterministic and clearly non-live.
const REFERENCE_TIME = 1_735_689_600;
const WINDOW: Record<ChartTimeframe, { count: number; step: number }> = {
  "1H": { count: 60, step: 60 },
  "24H": { count: 48, step: 1800 },
  "7D": { count: 56, step: 10800 },
  "1M": { count: 30, step: 86400 },
  "30D": { count: 30, step: 86400 },
  "3M": { count: 90, step: 86400 },
  "90D": { count: 90, step: 86400 },
  "1Y": { count: 52, step: 604800 },
  "3Y": { count: 156, step: 604800 },
  ALL: { count: 180, step: 604800 },
};

function hash(value: string) {
  let result = 2166136261;
  for (let i = 0; i < value.length; i += 1) result = Math.imul(result ^ value.charCodeAt(i), 16777619);
  return result >>> 0;
}

function randomAt(seed: number, index: number) {
  const value = Math.sin(seed * 0.00001 + index * 12.9898) * 43758.5453;
  return (value - Math.floor(value)) * 2 - 1;
}

function normalizeTimeframe(frame: string): ChartTimeframe {
  if (frame in WINDOW) return frame as ChartTimeframe;
  if (frame === "1D") return "24H";
  if (frame === "5M" || frame === "15M" || frame === "4H") return "1H";
  if (frame === "6M") return "3M";
  return "30D";
}

export function createMockLineSeries(
  seed: string,
  timeframe: string = "30D",
  options: { baseValue?: number; trendPercent?: number; points?: number } = {},
): MockChartPoint[] {
  const frame = normalizeTimeframe(timeframe);
  const window = WINDOW[frame];
  const count = Math.max(2, options.points ?? window.count);
  const step = window.step * (window.count / count);
  const base = options.baseValue ?? 100;
  const trend = (options.trendPercent ?? 16) / 100;
  const seedValue = hash(seed);

  return Array.from({ length: count }, (_, index) => {
    const progress = index / (count - 1);
    const wave = randomAt(seedValue, index) * 0.012 + Math.sin((progress * 5.2 + seedValue % 17) * Math.PI) * 0.018;
    const value = base * (1 - trend * (1 - progress) + wave);
    return { time: Math.round(REFERENCE_TIME - (count - 1 - index) * step) as UTCTimestamp, value: Math.max(value, base * 0.01) };
  });
}

export function createMockOhlcSeries(
  seed: string,
  timeframe: string = "30D",
  options: { baseValue?: number; trendPercent?: number; points?: number } = {},
): MockOhlcPoint[] {
  const line = createMockLineSeries(seed, timeframe, options);
  const seedValue = hash(`${seed}:ohlc`);
  return line.map((point, index) => {
    const previous = index === 0 ? point.value * (1 - (options.trendPercent ?? 16) / 100) : line[index - 1].value;
    const open = previous * (1 + randomAt(seedValue, index * 3) * 0.006);
    const close = point.value;
    const wick = Math.max(open, close) * (0.003 + Math.abs(randomAt(seedValue, index * 3 + 1)) * 0.009);
    return { time: point.time, value: close, open, close, high: Math.max(open, close) + wick, low: Math.min(open, close) - wick };
  });
}

export function createMockMarketCapSeries(timeframe: string = "30D") {
  return createMockLineSeries("marketpulse-global-market-cap", timeframe, { baseValue: 2.48e12, trendPercent: 5.2 });
}

