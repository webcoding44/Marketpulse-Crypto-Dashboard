"use client";

import { createContext, useContext, type Dispatch, type SetStateAction } from "react";
import type { FinancialChartKind } from "./lightweight-chart";

export interface ChartControls {
  timeframe: string;
  kind: FinancialChartKind;
  setKind: Dispatch<SetStateAction<FinancialChartKind>>;
  crosshairEnabled: boolean;
  setCrosshairEnabled: Dispatch<SetStateAction<boolean>>;
}

const Context = createContext<ChartControls | null>(null);

export const ChartControlsProvider = Context.Provider;

export function useChartControls() {
  return useContext(Context);
}
