"use client";

import React from "react";
import { Link } from "@/lib/i18n/navigation";
import { ArrowLeft, ShieldCheck, Sparkles, type LucideIcon } from "lucide-react";

interface AuthShellProps {
  title: string;
  subtitle?: string;
  badge?: string;
  icon?: LucideIcon | React.ComponentType<{ className?: string }> | React.ReactNode;
  backHref?: string;
  backLabel?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  securityNote?: string;
}

export default function AuthShell({
  title,
  subtitle,
  badge = "Knotiq Rugs Atelier",
  icon = Sparkles,
  backHref,
  backLabel = "Back to Atelier",
  children,
  footer,
  securityNote,
}: AuthShellProps) {
  const renderedIcon = React.isValidElement(icon) ? (
    icon
  ) : typeof icon === "function" || (typeof icon === "object" && icon !== null) ? (
    React.createElement(icon as React.ComponentType<{ className?: string }>, {
      className: "w-3.5 h-3.5 text-stone-800",
    })
  ) : (
    <Sparkles className="w-3.5 h-3.5 text-stone-800" />
  );
  return (
    <div className="w-full max-w-md mx-auto">
      {/* Back button if specified */}
      {backHref && (
        <div className="mb-6">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 text-xs font-medium text-stone-600 hover:text-stone-900 transition-colors py-1.5 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-stone-900 rounded-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{backLabel}</span>
          </Link>
        </div>
      )}

      {/* Card container */}
      <div className="bg-[#FAF8F5] border border-stone-200/90 rounded-2xl shadow-sm p-6 sm:p-8 md:p-9 text-stone-900">
        {/* Header */}
        <div className="text-center space-y-2.5 mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-stone-100/90 border border-stone-200/70 rounded-full text-[11px] font-medium tracking-wider uppercase text-stone-700">
            {renderedIcon}
            <span>{badge}</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-normal text-stone-900 tracking-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed max-w-xs mx-auto">
              {subtitle}
            </p>
          )}
        </div>

        {/* Form Body */}
        <div className="space-y-6">
          {children}
        </div>

        {/* Footer actions */}
        {footer && (
          <div className="mt-8 pt-6 border-t border-stone-200/80 text-center text-xs text-stone-600 space-y-2">
            {footer}
          </div>
        )}

        {/* Security Note */}
        {securityNote && (
          <div className="mt-6 pt-4 border-t border-stone-200/60 flex items-start gap-2 text-[11px] text-stone-500 leading-snug">
            <ShieldCheck className="w-3.5 h-3.5 text-stone-400 shrink-0 mt-0.5" />
            <span>{securityNote}</span>
          </div>
        )}
      </div>
    </div>
  );
}
