import { NextResponse } from "next/server";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import { getDerivativesExchangeList } from "@/lib/coingecko/derivatives-service";

export async function GET() {
  try {
    const data = await getDerivativesExchangeList();
    return NextResponse.json({ data }, { headers: { "Cache-Control": "private, max-age=300" } });
  } catch (error) {
    const status = error instanceof CoinGeckoApiError ? error.status : 502;
    const message = error instanceof CoinGeckoApiError ? error.message : "Derivatives exchange IDs are temporarily unavailable.";
    return NextResponse.json({ error: message }, { status });
  }
}
