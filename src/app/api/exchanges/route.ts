import { NextRequest, NextResponse } from "next/server";
import { getExchanges } from "@/lib/coingecko/exchange-service";
import { CoinGeckoApiError } from "@/lib/coingecko/client";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  try {
    const page = params.has("page") ? Number(params.get("page")) : undefined;
    const perPage = params.has("per_page") ? Number(params.get("per_page")) : undefined;
    const data = await getExchanges({ page, perPage });
    return NextResponse.json({ data, page: page ?? 1, perPage: perPage ?? 50 }, { headers: { "Cache-Control": "private, max-age=30" } });
  } catch (error) {
    const status = error instanceof CoinGeckoApiError ? error.status : 502;
    const message = error instanceof CoinGeckoApiError ? error.message : "Exchange data is temporarily unavailable.";
    return NextResponse.json({ error: message }, { status });
  }
}
