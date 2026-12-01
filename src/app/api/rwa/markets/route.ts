import { NextRequest, NextResponse } from "next/server";
import { getRwaMarkets, RwaApiError } from "@/lib/coingecko/rwa-service";
import type { RwaAssetType, RwaSortOrder } from "@/lib/coingecko/rwa-types";

function errorResponse(error: unknown) {
  const status = error instanceof RwaApiError ? error.status : 502;
  const message = error instanceof RwaApiError ? error.message : "RWA market data is temporarily unavailable.";
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  try {
    const ids = query.get("ids")?.split(",").filter(Boolean);
    const result = await getRwaMarkets({
      assetType: (query.get("asset_type") ?? undefined) as RwaAssetType | undefined,
      ids,
      page: query.has("page") ? Number(query.get("page")) : undefined,
      perPage: query.has("per_page") ? Number(query.get("per_page")) : undefined,
      order: (query.get("order") ?? undefined) as RwaSortOrder | undefined,
      sparkline: query.has("sparkline") ? query.get("sparkline") === "true" : undefined,
      priceChangePercentage: query.get("price_change_percentage") ?? undefined,
    });
    return NextResponse.json(result, { headers: { "Cache-Control": "private, max-age=30" } });
  } catch (error) {
    return errorResponse(error);
  }
}
