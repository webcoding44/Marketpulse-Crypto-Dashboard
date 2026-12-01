import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return <div className="space-y-6" role="status" aria-label="Loading NFT data">
    <div className="space-y-2"><Skeleton className="h-7 w-56" /><Skeleton className="h-4 w-96 max-w-full" /></div>
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Card key={i} className="overflow-hidden"><Skeleton className="aspect-[5/3] w-full rounded-none" /><div className="space-y-3 p-4"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-24" /><Skeleton className="h-6 w-32" /></div></Card>)}</div>
  </div>;
}
