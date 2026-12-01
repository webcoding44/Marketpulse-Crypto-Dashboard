import { NextRequest, NextResponse } from "next/server";
import { getExchangeDetails } from "@/lib/coingecko/exchange-service";
import { CoinGeckoApiError } from "@/lib/coingecko/client";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const data = await getExchangeDetails(id);
    return NextResponse.json({ data }, { headers: { "Cache-Control": "private, max-age=45" } });
  } catch (error) {
    const status = error instanceof CoinGeckoApiError ? error.status : 502;
    const message = error instanceof CoinGeckoApiError ? error.message : "Exchange details are temporarily unavailable.";
    return NextResponse.json({ error: message }, { status });
  }
}
