import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  TrendingUp,
  TrendingDown,
  ArrowRight,
  AlertCircle,
  LucideIcon,
} from "lucide-react";

export interface QuietKpiCardProps {
  title: string;
  value: string | number;
  delta?: {
    value: string;
    type: "increase" | "decrease" | "neutral" | "urgent";
    comparisonLabel?: string;
  };
  sparklineData?: number[];
  sparklineColor?: string;
  icon?: LucideIcon | React.ReactNode;
  subtext?: string;
  badge?: {
    label: string;
    variant: "default" | "warning" | "danger" | "success";
  };
  href?: string;
  className?: string;
}

export function QuietKpiCard({
  title,
  value,
  delta,
  sparklineData,
  sparklineColor = "#1B2A41",
  icon,
  subtext,
  badge,
  href,
  className,
}: QuietKpiCardProps) {
  const cardContent = (
    <div
      className={cn(
        "group relative bg-card border border-border rounded-[var(--radius-card,0.5rem)] p-4 sm:p-5 transition-all duration-200",
        href && "hover:border-foreground/30 hover:shadow-2xs cursor-pointer",
        className
      )}
    >
      {/* Header: Title + Icon / Badge */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider line-clamp-1">
          {title}
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          {badge && (
            <span
              className={cn(
                "inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold tracking-wide uppercase",
                badge.variant === "warning" && "bg-amber-500/10 text-amber-700 border border-amber-500/20",
                badge.variant === "danger" && "bg-rose-500/10 text-rose-700 border border-rose-500/20 animate-pulse",
                badge.variant === "success" && "bg-emerald-500/10 text-emerald-700 border border-emerald-500/20",
                badge.variant === "default" && "bg-muted text-muted-foreground border border-border"
              )}
            >
              {badge.label}
            </span>
          )}
          {React.isValidElement(icon) ? (
            <div className="p-1.5 rounded-md bg-muted/60 text-muted-foreground group-hover:text-foreground transition-colors">
              {icon}
            </div>
          ) : icon ? (
            <div className="p-1.5 rounded-md bg-muted/60 text-muted-foreground group-hover:text-foreground transition-colors">
              {React.createElement(icon as React.ComponentType<{ className?: string }>, {
                className: "w-3.5 h-3.5",
              })}
            </div>
          ) : null}
        </div>
      </div>

      {/* Primary Value */}
      <div className="flex items-baseline justify-between gap-2">
        <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground font-mono num">
          {value}
        </div>
        {href && (
          <ArrowRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
        )}
      </div>

      {/* Delta & Subtext */}
      <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
        {delta && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={cn(
                "inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[11px] font-medium font-mono",
                delta.type === "increase" && "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
                delta.type === "decrease" && "bg-rose-500/10 text-rose-700 dark:text-rose-400",
                delta.type === "urgent" && "bg-rose-500/15 text-rose-800 dark:text-rose-300 font-semibold",
                delta.type === "neutral" && "bg-muted text-muted-foreground"
              )}
            >
              {delta.type === "increase" && <TrendingUp className="w-3 h-3" />}
              {delta.type === "decrease" && <TrendingDown className="w-3 h-3" />}
              {delta.type === "urgent" && <AlertCircle className="w-3 h-3" />}
              <span>{delta.value}</span>
            </span>
            {delta.comparisonLabel && (
              <span className="text-[11px] text-muted-foreground/80 hidden sm:inline">
                {delta.comparisonLabel}
              </span>
            )}
          </div>
        )}

        {subtext && !delta && (
          <span className="text-[11px] text-muted-foreground/90 font-medium">
            {subtext}
          </span>
        )}

        {/* Micro Sparkline Preview */}
        {sparklineData && sparklineData.length > 1 && (
          <div className="ml-auto shrink-0 w-16 sm:w-20 h-6">
            <MicroSparkline data={sparklineData} strokeColor={sparklineColor} />
          </div>
        )}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[var(--radius-card,0.5rem)]">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}

/**
 * Lightweight SVG Micro-Sparkline
 */
function MicroSparkline({
  data,
  strokeColor,
}: {
  data: number[];
  strokeColor: string;
}) {
  const width = 80;
  const height = 24;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 6) - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-full overflow-visible"
      preserveAspectRatio="none"
    >
      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}
