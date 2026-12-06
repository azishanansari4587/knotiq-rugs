import React from "react";

export default function OrdersLoading() {
  return (
    <div className="space-y-6 animate-pulse max-w-7xl mx-auto">
      {/* Header Skeleton */}
      <div className="pb-5 border-b border-stone-200/80 dark:border-stone-800 space-y-2">
        <div className="h-4 bg-stone-200 dark:bg-stone-800 rounded-md w-28" />
        <div className="h-8 bg-stone-200 dark:bg-stone-800 rounded-xl w-64" />
        <div className="h-4 bg-stone-100 dark:bg-stone-800/60 rounded-md w-96 max-w-full" />
      </div>

      {/* Orders List / Cards Skeleton */}
      <div className="space-y-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-5 bg-stone-200 dark:bg-stone-800 rounded-md w-36" />
              <div className="h-6 bg-stone-100 dark:bg-stone-800 rounded-full w-24" />
            </div>
            <div className="h-4 bg-stone-100 dark:bg-stone-800/60 rounded-md w-3/4" />
            <div className="h-2 bg-stone-100 dark:bg-stone-800 rounded-full w-full mt-2" />
          </div>
        ))}
      </div>
    </div>
  );
}
