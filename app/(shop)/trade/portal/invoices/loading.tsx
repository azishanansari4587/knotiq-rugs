import React from "react";

export default function InvoicesLoading() {
  return (
    <div className="space-y-6 animate-pulse max-w-7xl mx-auto">
      {/* Header Skeleton */}
      <div className="pb-5 border-b border-stone-200/80 dark:border-stone-800 space-y-2">
        <div className="h-4 bg-stone-200 dark:bg-stone-800 rounded-md w-36" />
        <div className="h-8 bg-stone-200 dark:bg-stone-800 rounded-xl w-72" />
        <div className="h-4 bg-stone-100 dark:bg-stone-800/60 rounded-md w-96 max-w-full" />
      </div>

      {/* Metrics Row Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 space-y-2"
          >
            <div className="h-3 bg-stone-200 dark:bg-stone-800 rounded-md w-24" />
            <div className="h-7 bg-stone-200 dark:bg-stone-800 rounded-lg w-32" />
          </div>
        ))}
      </div>

      {/* Table Skeleton */}
      <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-12 bg-stone-50 dark:bg-stone-800/50 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
