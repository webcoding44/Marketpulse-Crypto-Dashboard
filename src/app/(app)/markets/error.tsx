"use client";

import { RefreshCw, TriangleAlert } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

export default function MarketsError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="rounded-2xl border border-line bg-card p-6"><EmptyState icon={<TriangleAlert />} title="Market data is unavailable" description="CoinGecko could not provide this market view. Please retry in a moment." action={<button type="button" onClick={reset} className="inline-flex h-9 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-white"><RefreshCw className="size-4" />Retry</button>} /></div>;
}
