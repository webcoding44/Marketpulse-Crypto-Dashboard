import { NextRequest, NextResponse } from "next/server";
import { getExchangeVolumeChart } from "@/lib/coingecko/exchange-service";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import type { ExchangeVolumeDays } from "@/lib/coingecko/exchange-types";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const days = Number(request.nextUrl.searchParams.get("days") ?? "7") as ExchangeVolumeDays;
    const data = await getExchangeVolumeChart(id, days);
    return NextResponse.json({ data, days }, { headers: { "Cache-Control": "private, max-age=120" } });
  } catch (error) {
    const status = error instanceof CoinGeckoApiError ? error.status : 502;
    const message = error instanceof CoinGeckoApiError ? error.message : "Exchange volume history is temporarily unavailable.";
    return NextResponse.json({ error: message }, { status });
  }
}
