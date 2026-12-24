import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return <div className="space-y-6" role="status" aria-label="Loading NFT data">
    <div className="inline-flex max-w-full gap-1 overflow-hidden border-b border-line"><Skeleton className="h-11 w-24 rounded-lg" /><Skeleton className="h-11 w-24 rounded-lg" /><Skeleton className="h-11 w-24 rounded-lg" /><Skeleton className="h-11 w-36 rounded-lg" /></div>
    <div className="space-y-2"><Skeleton className="h-7 w-56" /><Skeleton className="h-4 w-96 max-w-full" /></div>
    <div className="space-y-3"><div className="space-y-1.5"><Skeleton className="h-5 w-48" /><Skeleton className="h-3.5 w-72 max-w-full" /></div><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 7 }, (_, i) => <Card key={i} className="overflow-hidden"><Skeleton className="aspect-[5/3] w-full rounded-none" /><div className="space-y-3 p-4"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-24" /><Skeleton className="h-6 w-32" /><Skeleton className="h-3 w-full" /></div></Card>)}</div></div>
    <div className="space-y-3"><div className="space-y-1.5"><Skeleton className="h-5 w-40" /><Skeleton className="h-3.5 w-80 max-w-full" /></div><div className="grid grid-cols-1 gap-4 md:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <Card key={i} className="overflow-hidden"><div className="flex items-center gap-3 border-b border-line p-4"><Skeleton className="size-12 rounded-xl" /><div className="space-y-1.5"><Skeleton className="h-3 w-20" /><Skeleton className="h-4 w-36" /></div></div><div className="grid grid-cols-2 gap-3 p-4"><Skeleton className="h-10" /><Skeleton className="h-10" /><Skeleton className="h-10" /><Skeleton className="h-10" /></div></Card>)}</div></div>
    <div className="space-y-3"><div className="space-y-1.5"><Skeleton className="h-5 w-40" /><Skeleton className="h-3.5 w-96 max-w-full" /></div><div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Card key={i} className="flex items-center gap-3 p-4"><Skeleton className="size-11 rounded-xl" /><div className="space-y-1.5"><Skeleton className="h-4 w-32" /><Skeleton className="h-3 w-24" /></div></Card>)}</div></div>
    <Card className="p-4"><Skeleton className="h-4 w-96 max-w-full" /></Card>
    <div className="grid gap-4 sm:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <Card key={i} className="h-[60px] p-4"><Skeleton className="h-4 w-40" /></Card>)}</div>
  </div>;
}
