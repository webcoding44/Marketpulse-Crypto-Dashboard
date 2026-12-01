import { NextRequest, NextResponse } from "next/server";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import { getDerivativesExchangeDetails } from "@/lib/coingecko/derivatives-service";
import type { DerivativesIncludeTickers } from "@/lib/coingecko/derivatives-types";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const includeTickers = (request.nextUrl.searchParams.get("include_tickers") ?? "unexpired") as DerivativesIncludeTickers;
    const data = await getDerivativesExchangeDetails(id, includeTickers);
    return NextResponse.json({ data }, { headers: { "Cache-Control": "private, max-age=30" } });
  } catch (error) {
    const status = error instanceof CoinGeckoApiError ? error.status : 502;
    const message = error instanceof CoinGeckoApiError ? error.message : "Derivatives exchange details are temporarily unavailable.";
    return NextResponse.json({ error: message }, { status });
  }
}
