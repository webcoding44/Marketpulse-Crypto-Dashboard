import { NextRequest, NextResponse } from "next/server";
import { getExchangeTickers } from "@/lib/coingecko/exchange-service";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import type { ExchangeTickerOrder } from "@/lib/coingecko/exchange-types";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const query = request.nextUrl.searchParams;
  try {
    const { id } = await params;
    const data = await getExchangeTickers(id, {
      page: query.has("page") ? Number(query.get("page")) : undefined,
      order: (query.get("order") ?? undefined) as ExchangeTickerOrder | undefined,
      coinIds: query.get("coin_ids")?.split(",").map((value) => value.trim()).filter(Boolean),
      includeExchangeLogo: query.has("include_exchange_logo") ? query.get("include_exchange_logo") === "true" : undefined,
      depth: query.get("depth") === "true",
    });
    return NextResponse.json({ data }, { headers: { "Cache-Control": "private, max-age=30" } });
  } catch (error) {
    const status = error instanceof CoinGeckoApiError ? error.status : 502;
    const message = error instanceof CoinGeckoApiError ? error.message : "Exchange ticker data is temporarily unavailable.";
    return NextResponse.json({ error: message }, { status });
  }
}
