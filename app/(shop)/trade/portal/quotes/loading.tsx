import React from "react";

export default function QuotesLoading() {
  return (
    <div className="space-y-6 animate-pulse max-w-7xl mx-auto">
      {/* Header Skeleton */}
      <div className="pb-5 border-b border-stone-200/80 dark:border-stone-800 space-y-2">
        <div className="h-4 bg-stone-200 dark:bg-stone-800 rounded-md w-28" />
        <div className="h-8 bg-stone-200 dark:bg-stone-800 rounded-xl w-60" />
        <div className="h-4 bg-stone-100 dark:bg-stone-800/60 rounded-md w-80 max-w-full" />
      </div>

      {/* Filter Tabs Skeleton */}
      <div className="flex gap-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-8 bg-stone-100 dark:bg-stone-800 rounded-full w-24" />
        ))}
      </div>

      {/* Table Skeleton */}
      <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 space-y-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-12 bg-stone-50 dark:bg-stone-800/50 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
