import React from "react";

export default function CatalogSkeleton() {
  return (
    <div className="min-h-screen bg-bg">
      {/* Editorial Header Skeleton */}
      <div className="pt-28 pb-12 px-4 sm:px-8 lg:px-12 max-w-[1280px] mx-auto border-b border-line animate-pulse">
        <div className="h-3 w-28 bg-surface rounded-xs mb-3" />
        <div className="h-10 w-72 bg-surface rounded-xs mb-4" />
        <div className="h-4 max-w-lg bg-surface rounded-xs" />
      </div>

      {/* Product Grid Skeleton */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-12 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="animate-pulse space-y-3">
              <div className="aspect-[4/5] bg-surface rounded-xs border border-line" />
              <div className="space-y-1.5 pt-1">
                <div className="h-3 w-20 bg-surface rounded-xs" />
                <div className="h-4 w-4/5 bg-surface rounded-xs" />
                <div className="h-3 w-32 bg-surface rounded-xs" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
