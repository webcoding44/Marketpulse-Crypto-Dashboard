"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";

export default function MarketsError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <Card><ErrorState title="Market data is unavailable" description="CoinGecko could not provide this market view. Please retry in a moment." action={<Button variant="primary" icon={<RefreshCw className="size-4" />} onClick={reset}>Retry</Button>} /></Card>;
}
