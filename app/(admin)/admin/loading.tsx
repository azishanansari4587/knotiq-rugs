import { Skeleton } from "@/components/ui/skeleton";

export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-in fade-in-50 duration-200">
      {/* Page Header Skeleton */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-6">
        <div className="space-y-2">
          <Skeleton className="h-7 w-48 rounded-md bg-muted" />
          <Skeleton className="h-4 w-72 rounded-md bg-muted/60" />
        </div>
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-24 rounded-md bg-muted" />
          <Skeleton className="h-9 w-32 rounded-md bg-muted" />
        </div>
      </div>

      {/* Metrics / KPI Cards Skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="rounded-lg border border-border bg-card p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-24 bg-muted" />
              <Skeleton className="h-5 w-5 rounded-full bg-muted/60" />
            </div>
            <Skeleton className="h-8 w-32 bg-muted" />
            <Skeleton className="h-3 w-40 bg-muted/50" />
          </div>
        ))}
      </div>

      {/* Main Table / Content Skeleton */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between gap-4">
          <Skeleton className="h-9 w-64 rounded-md bg-muted" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-20 rounded-md bg-muted/70" />
            <Skeleton className="h-9 w-24 rounded-md bg-muted/70" />
          </div>
        </div>

        <div className="divide-y divide-border/60">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center justify-between p-4 gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <Skeleton className="h-10 w-10 rounded-md bg-muted shrink-0" />
                <div className="space-y-1.5 min-w-0">
                  <Skeleton className="h-4 w-40 bg-muted" />
                  <Skeleton className="h-3 w-28 bg-muted/60" />
                </div>
              </div>
              <Skeleton className="h-4 w-20 bg-muted/70 hidden sm:block" />
              <Skeleton className="h-6 w-16 rounded-full bg-muted/60" />
              <Skeleton className="h-4 w-12 bg-muted/80" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
