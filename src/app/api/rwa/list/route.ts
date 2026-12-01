import { NextRequest, NextResponse } from "next/server";
import { getRwaList, RwaApiError } from "@/lib/coingecko/rwa-service";

export async function GET(request: NextRequest) {
  try {
    const data = await getRwaList(request.nextUrl.searchParams.get("asset_type") ?? undefined);
    return NextResponse.json({ data }, { headers: { "Cache-Control": "private, max-age=300" } });
  } catch (error) {
    const status = error instanceof RwaApiError ? error.status : 502;
    const message = error instanceof RwaApiError ? error.message : "RWA metadata is temporarily unavailable.";
    return NextResponse.json({ error: message }, { status });
  }
}
