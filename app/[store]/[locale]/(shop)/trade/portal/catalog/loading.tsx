import React from "react";

export default function CatalogLoading() {
  return (
    <div className="space-y-6 animate-pulse max-w-7xl mx-auto">
      {/* Header Skeleton */}
      <div className="pb-5 border-b border-stone-200/80 dark:border-stone-800 space-y-2">
        <div className="h-4 bg-stone-200 dark:bg-stone-800 rounded-md w-32" />
        <div className="h-8 bg-stone-200 dark:bg-stone-800 rounded-xl w-64" />
        <div className="h-4 bg-stone-100 dark:bg-stone-800/60 rounded-md w-80 max-w-full" />
      </div>

      {/* Grid of Rug Cards Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 overflow-hidden space-y-3 p-3"
          >
            <div className="aspect-3/4 bg-stone-100 dark:bg-stone-800 rounded-xl" />
            <div className="h-4 bg-stone-200 dark:bg-stone-800 rounded-md w-3/4" />
            <div className="h-3 bg-stone-100 dark:bg-stone-800/60 rounded-md w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}
