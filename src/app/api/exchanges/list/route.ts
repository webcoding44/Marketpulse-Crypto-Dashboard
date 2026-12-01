import { NextResponse } from "next/server";
import { getExchangeList } from "@/lib/coingecko/exchange-service";
import { CoinGeckoApiError } from "@/lib/coingecko/client";

export async function GET() {
  try {
    const data = await getExchangeList();
    return NextResponse.json({ data }, { headers: { "Cache-Control": "private, max-age=300" } });
  } catch (error) {
    const status = error instanceof CoinGeckoApiError ? error.status : 502;
    const message = error instanceof CoinGeckoApiError ? error.message : "Exchange metadata is temporarily unavailable.";
    return NextResponse.json({ error: message }, { status });
  }
}
