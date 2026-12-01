import { NextRequest, NextResponse } from "next/server";
import { CoinGeckoApiError } from "@/lib/coingecko/client";
import { getDerivatives } from "@/lib/coingecko/derivatives-service";
import type { DerivativeContractType, DerivativeOrder } from "@/lib/coingecko/derivatives-types";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  try {
    const data = await getDerivatives({
      coinIds: query.get("coin_ids")?.split(",").map((value) => value.trim()).filter(Boolean) ?? [],
      rwaIds: query.get("rwa_ids")?.split(",").map((value) => value.trim()).filter(Boolean) ?? [],
      exchangeIds: query.get("exchange_ids")?.split(",").map((value) => value.trim()).filter(Boolean) ?? [],
      contractType: (query.get("contract_type") ?? undefined) as DerivativeContractType | undefined,
      page: query.has("page") ? Number(query.get("page")) : undefined,
      perPage: query.has("per_page") ? Number(query.get("per_page")) : undefined,
      order: (query.get("order") ?? undefined) as DerivativeOrder | undefined,
    });
    return NextResponse.json({ data }, { headers: { "Cache-Control": "private, max-age=20" } });
  } catch (error) {
    const status = error instanceof CoinGeckoApiError ? error.status : 502;
    const message = error instanceof CoinGeckoApiError ? error.message : "Derivatives data is temporarily unavailable.";
    return NextResponse.json({ error: message }, { status });
  }
}
