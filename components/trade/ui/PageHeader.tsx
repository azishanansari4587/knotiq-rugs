"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface PageHeaderProps {
  title: string;
  eyebrow?: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  onBack?: () => void;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  eyebrow,
  description,
  backHref,
  backLabel = "Back",
  onBack,
  actions,
  children,
  className = "",
}: PageHeaderProps) {
  return (
    <div className={`mb-6 sm:mb-8 pb-5 border-b border-stone-200/80 dark:border-stone-800 ${className}`}>
      {/* Back Link or Button */}
      {(backHref || onBack) && (
        <div className="mb-3">
          {backHref ? (
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 transition-colors group"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span>{backLabel}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 transition-colors group"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span>{backLabel}</span>
            </button>
          )}
        </div>
      )}

      {/* Main Row: Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1 min-w-0">
          {eyebrow && (
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              <span>{eyebrow}</span>
            </div>
          )}
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 truncate">
            {title}
          </h1>
          {description && (
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-2xl leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2.5 sm:self-center shrink-0">
            {actions}
          </div>
        )}
      </div>

      {/* Optional sub-content (filter bars, tabs) */}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
