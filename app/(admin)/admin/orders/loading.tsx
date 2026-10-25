import { Skeleton } from "@/components/ui/skeleton";

export default function OrdersLoading() {
  return (
    <div className="space-y-6 animate-in fade-in-50 duration-200">
      {/* Header Skeleton */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-6">
        <div className="space-y-2">
          <Skeleton className="h-7 w-32 rounded-md bg-muted" />
          <Skeleton className="h-4 w-64 rounded-md bg-muted/60" />
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-28 rounded-md bg-muted" />
          <Skeleton className="h-9 w-32 rounded-md bg-muted" />
        </div>
      </div>

      {/* Orders Filter Tabs Skeleton */}
      <div className="flex items-center gap-2 border-b border-border pb-2">
        {[...Array(6)].map((_, i) => (
          <Skeleton key={i} className="h-8 w-20 rounded-md bg-muted/80" />
        ))}
      </div>

      {/* Orders Table Skeleton */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between gap-4">
          <Skeleton className="h-9 w-72 rounded-md bg-muted" />
          <Skeleton className="h-9 w-28 rounded-md bg-muted/70" />
        </div>
        <div className="divide-y divide-border/60">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="flex items-center justify-between p-4 gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <Skeleton className="h-4 w-28 bg-muted font-mono" />
                <Skeleton className="h-4 w-36 bg-muted/70" />
              </div>
              <Skeleton className="h-4 w-24 bg-muted/60 hidden md:block" />
              <Skeleton className="h-6 w-20 rounded-full bg-muted/80" />
              <Skeleton className="h-4 w-16 bg-muted font-mono" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
