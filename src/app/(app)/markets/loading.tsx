import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function MarketsLoading() {
  return <div role="status" aria-label="Loading market data" className="space-y-5">
    <div className="inline-flex max-w-full gap-1 overflow-hidden rounded-xl border border-line bg-card p-1 shadow-card"><Skeleton className="h-11 w-24 rounded-lg" /><Skeleton className="h-11 w-24 rounded-lg" /><Skeleton className="h-11 w-36 rounded-lg" /><Skeleton className="h-11 w-24 rounded-lg" /></div>
    <div className="space-y-2"><Skeleton className="h-8 w-64 max-w-full" /><Skeleton className="h-4 w-96 max-w-full" /></div>
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3"><Skeleton className="h-10 w-full sm:w-64" /><Skeleton className="h-4 w-32" /></div>
      <div className="space-y-0 px-4">{Array.from({ length: 8 }, (_, index) => <div key={index} className="flex items-center gap-4 border-b border-line/70 py-4 last:border-0"><Skeleton className="size-9 shrink-0 rounded-full" /><Skeleton className="h-4 w-36 max-w-[28vw]" /><Skeleton className="ml-auto h-4 w-20" /><Skeleton className="hidden h-4 w-16 sm:block" /><Skeleton className="hidden h-4 w-24 md:block" /></div>)}</div>
    </Card>
  </div>;
}
