import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function DefiLoading() {
  return <div role="status" aria-label="Loading DeFi data" className="space-y-6"><div className="space-y-2"><Skeleton className="h-7 w-56" /><Skeleton className="h-4 w-96 max-w-full" /></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <Card key={index} className="space-y-3 p-5"><Skeleton className="h-4 w-28" /><Skeleton className="h-7 w-36" /></Card>)}</div><Card className="space-y-3 p-5">{Array.from({ length: 7 }, (_, index) => <Skeleton key={index} className="h-10 w-full" />)}</Card></div>;
}
