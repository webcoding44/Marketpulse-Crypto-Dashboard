import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function MarketsLoading() {
  return <div role="status" aria-label="Loading market data" className="space-y-6">
    <div className="flex gap-1 rounded-xl border border-line bg-card p-1 shadow-card"><Skeleton className="h-8 w-24 rounded-lg" /><Skeleton className="h-8 w-24 rounded-lg" /><Skeleton className="h-8 w-36 rounded-lg" /><Skeleton className="h-8 w-24 rounded-lg" /></div>
    <div className="space-y-2"><Skeleton className="h-7 w-64" /><Skeleton className="h-4 w-96 max-w-full" /></div>
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">{Array.from({ length: 5 }, (_, index) => <Card key={index} className="space-y-3 p-4"><Skeleton className="h-4 w-28" /><Skeleton className="h-6 w-36" /><Skeleton className="h-3 w-24" /></Card>)}</div>
    <Card className="overflow-hidden p-4"><Skeleton className="mb-4 h-9 w-64" />{Array.from({ length: 8 }, (_, index) => <Skeleton key={index} className="mb-2 h-11 w-full" />)}</Card>
  </div>;
}
