import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface PageHeaderTab {
  label: string;
  value?: string;
  href?: string;
  count?: number;
  active?: boolean;
  onClick?: () => void;
}

export interface PageHeaderProps {
  title: string;
  description?: string;
  primaryAction?: React.ReactNode;
  children?: React.ReactNode;
  tabs?: PageHeaderTab[];
  badge?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  primaryAction,
  children,
  tabs,
  badge,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {title}
            </h1>
            {badge}
          </div>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>

        {(primaryAction || children) && (
          <div className="flex items-center gap-2.5 shrink-0">
            {primaryAction}
            {children}
          </div>
        )}
      </div>

      {tabs && tabs.length > 0 && (
        <div className="border-b border-border -mb-px flex items-center gap-1 overflow-x-auto custom-scrollbar">
          {tabs.map((tab, idx) => {
            const content = (
              <>
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span
                    className={cn(
                      "px-1.5 py-0.5 rounded text-xs num",
                      tab.active
                        ? "bg-primary/10 text-primary font-semibold"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {tab.count}
                  </span>
                )}
              </>
            );

            const tabClasses = cn(
              "flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap -mb-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-t-sm",
              tab.active
                ? "border-primary text-foreground font-semibold"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            );

            if (tab.href) {
              return (
                <Link
                  key={tab.href || idx}
                  href={tab.href}
                  className={tabClasses}
                >
                  {content}
                </Link>
              );
            }

            return (
              <button
                key={tab.value || idx}
                type="button"
                onClick={tab.onClick}
                className={tabClasses}
              >
                {content}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
