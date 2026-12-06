import React from "react";

export default function TradePortalLoading() {
  return (
    <div className="space-y-6 sm:space-y-8 animate-pulse max-w-7xl mx-auto">
      {/* Header Skeleton */}
      <div className="pb-5 border-b border-stone-200/80 dark:border-stone-800 space-y-2">
        <div className="h-4 bg-stone-200 dark:bg-stone-800 rounded-md w-32" />
        <div className="h-8 bg-stone-200 dark:bg-stone-800 rounded-xl w-64 sm:w-80" />
        <div className="h-4 bg-stone-100 dark:bg-stone-800/60 rounded-md w-96 max-w-full" />
      </div>

      {/* Metrics Row Skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="h-3 bg-stone-200 dark:bg-stone-800 rounded-md w-20" />
              <div className="w-8 h-8 rounded-xl bg-stone-100 dark:bg-stone-800" />
            </div>
            <div className="h-7 bg-stone-200 dark:bg-stone-800 rounded-lg w-24" />
          </div>
        ))}
      </div>

      {/* Main Content / Table Skeleton */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-5 bg-stone-200 dark:bg-stone-800 rounded-md w-40" />
          <div className="h-8 bg-stone-100 dark:bg-stone-800 rounded-xl w-24" />
        </div>
        <div className="space-y-3 pt-2">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-12 bg-stone-50 dark:bg-stone-800/50 rounded-xl"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
