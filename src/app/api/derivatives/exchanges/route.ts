import { NextRequest, NextResponse } from "next/server";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import { getDerivativesExchanges } from "@/lib/coingecko/derivatives-service";
import type { DerivativesExchangeOrder } from "@/lib/coingecko/derivatives-types";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  try {
    const data = await getDerivativesExchanges({
      page: query.has("page") ? Number(query.get("page")) : undefined,
      perPage: query.has("per_page") ? Number(query.get("per_page")) : undefined,
      order: (query.get("order") ?? undefined) as DerivativesExchangeOrder | undefined,
    });
    return NextResponse.json({ data }, { headers: { "Cache-Control": "private, max-age=30" } });
  } catch (error) {
    const status = error instanceof CoinGeckoApiError ? error.status : 502;
    const message = error instanceof CoinGeckoApiError ? error.message : "Derivatives exchanges are temporarily unavailable.";
    return NextResponse.json({ error: message }, { status });
  }
}
