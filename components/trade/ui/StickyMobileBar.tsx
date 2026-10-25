"use client";

import React from "react";

interface StickyMobileBarProps {
  children: React.ReactNode;
  summary?: React.ReactNode;
  className?: string;
}

/**
 * Sticky mobile bottom action bar.
 * Appears fixed at the bottom on mobile screens (<640px) down to 360px viewport width.
 * Provides high-contrast, accessible primary actions (e.g., 'Add to Quote', 'Confirm PO', 'Submit RFQ').
 */
export function StickyMobileBar({
  children,
  summary,
  className = "",
}: StickyMobileBarProps) {
  return (
    <div
      className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 p-3 sm:p-4 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-t border-stone-200 dark:border-stone-800 shadow-xl safe-area-bottom ${className}`}
      role="region"
      aria-label="Mobile Quick Actions"
    >
      <div className="max-w-md mx-auto flex items-center justify-between gap-3">
        {summary && <div className="min-w-0 flex-1">{summary}</div>}
        <div className="flex items-center gap-2 shrink-0">{children}</div>
      </div>
    </div>
  );
}
