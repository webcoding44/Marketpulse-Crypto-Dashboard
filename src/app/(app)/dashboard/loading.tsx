import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return <div className="space-y-6" role="status" aria-label="Loading global market overview">
    <div className="space-y-2"><Skeleton className="h-8 w-72 max-w-full" /><Skeleton className="h-4 w-96 max-w-full" /></div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">{Array.from({ length: 6 }).map((_, i) => <Card key={i} className="space-y-3 p-4"><Skeleton className="h-3 w-28" /><Skeleton className="h-8 w-36" /><Skeleton className="h-3 w-16" /></Card>)}</div>
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12"><Card className="space-y-4 p-5 xl:col-span-8"><Skeleton className="h-5 w-48" /><Skeleton className="h-[250px] w-full" /></Card><Card className="space-y-4 p-5 xl:col-span-4"><Skeleton className="h-5 w-48" /><Skeleton className="mx-auto size-36 rounded-full" /><Skeleton className="h-4 w-full" /></Card></div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <Card key={i} className="space-y-3 p-4"><Skeleton className="h-8 w-8 rounded-full" /><Skeleton className="h-4 w-32" /><Skeleton className="h-4 w-24" /></Card>)}</div>
    <Card className="space-y-3 p-5"><Skeleton className="h-5 w-52" />{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</Card>
  </div>;
}
