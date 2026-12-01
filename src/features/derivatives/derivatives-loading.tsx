import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type View = "overview" | "contracts" | "exchanges" | "detail";

export function DerivativesLoading({ view }: { view: View }) {
  const metrics = view === "overview" || view === "exchanges" ? 5 : view === "detail" ? 4 : 4;
  const rows = view === "detail" ? 6 : 8;
  return <div className="space-y-6" role="status" aria-label="Loading derivatives data">
    <div className="space-y-2"><Skeleton className="h-7 w-60" /><Skeleton className="h-4 w-96 max-w-full" /></div>
    <div className={`grid grid-cols-2 gap-4 ${metrics === 5 ? "xl:grid-cols-5" : "xl:grid-cols-4"}`}>
      {Array.from({ length: metrics }, (_, index) => <Card key={index} className="space-y-3 p-5"><Skeleton className="h-4 w-28" /><Skeleton className="h-7 w-36" /><Skeleton className="h-3 w-24" /></Card>)}
    </div>
    {view === "contracts" && <Card className="flex flex-wrap gap-3 p-4"><Skeleton className="h-10 w-48" /><Skeleton className="h-10 w-40" /><Skeleton className="h-10 w-40" /><Skeleton className="h-10 w-36" /></Card>}
    <Card className="space-y-3 overflow-hidden p-5"><Skeleton className="mb-5 h-5 w-56" />{Array.from({ length: rows }, (_, index) => <Skeleton key={index} className="h-10 w-full" />)}</Card>
  </div>;
}
