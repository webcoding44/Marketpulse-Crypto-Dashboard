"use client";
import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

export function OverviewRetry() {
  const router = useRouter();
  return <button type="button" onClick={() => router.refresh()} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-soft hover:text-ink"><RefreshCw className="size-3.5" />Retry</button>;
}
