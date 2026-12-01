import { NextRequest, NextResponse } from "next/server";
import { getRwaById, RwaApiError } from "@/lib/coingecko/rwa-service";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const data = await getRwaById(id);
    return NextResponse.json({ data }, { headers: { "Cache-Control": "private, max-age=30" } });
  } catch (error) {
    const status = error instanceof RwaApiError ? error.status : 502;
    const message = error instanceof RwaApiError ? error.message : "RWA details are temporarily unavailable.";
    return NextResponse.json({ error: message }, { status });
  }
}
