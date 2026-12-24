"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";

export default function DefiError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <Card><ErrorState title="Onchain data is unavailable" description="CoinGecko could not provide this DeFi view. Check the network selection or retry shortly." action={<Button variant="primary" icon={<RefreshCw className="size-4" />} onClick={reset}>Retry</Button>} /></Card>;
}
