"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Bar,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { DollarSign, ShoppingBag, Layers, Inbox, BarChart2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TimeSeriesPoint {
  date: string;
  fullDate: string;
  revenue: number;
  orders: number;
  leads?: number;
}

export interface PipelineStageCount {
  stage: string;
  count: number;
  color: string;
}

interface DashboardChartsProps {
  timeSeriesData: TimeSeriesPoint[];
  pipelineData: PipelineStageCount[];
  periodLabel?: string;
  className?: string;
}

export function DashboardCharts({
  timeSeriesData,
  pipelineData,
  periodLabel = "Selected Period",
  className,
}: DashboardChartsProps) {
  const [activeMetric, setActiveMetric] = useState<"both" | "revenue" | "orders">("both");

  // Atelier Chart Palette Tokens
  const chartTokens = {
    revenue: "#1B2A41", // --chart-1: Atelier Navy
    revenueFill: "rgba(27, 42, 65, 0.12)",
    orders: "#B5573A",  // --chart-2: Terracotta
    leads: "#2F7D4F",   // --chart-3: Forest Green
    grid: "#E4DFD6",    // --border
    text: "#5F574D",    // --muted-foreground
  };

  const hasData = timeSeriesData.length > 0 && timeSeriesData.some((d) => d.revenue > 0 || d.orders > 0);
  const totalPeriodRevenue = timeSeriesData.reduce((acc, d) => acc + d.revenue, 0);
  const totalPeriodOrders = timeSeriesData.reduce((acc, d) => acc + d.orders, 0);

  return (
    <div className={cn("grid grid-cols-1 lg:grid-cols-7 gap-6", className)}>
      {/* 1. PRIMARY CHART: Revenue & Orders Dual Performance (Lg: 5 Cols) */}
      <div className="lg:col-span-5 bg-card border border-border rounded-[var(--radius-card,0.5rem)] p-4 sm:p-6 shadow-none flex flex-col">
        {/* Header with Title & Metric Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-foreground tracking-tight">
                Sales & Orders Performance
              </h2>
              <span className="text-xs text-muted-foreground font-mono">
                ({periodLabel})
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Daily revenue trajectory (INR ₹) and transaction volumes
            </p>
          </div>

          {/* Metric View Controls */}
          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-md text-xs self-start sm:self-auto">
            <button
              onClick={() => setActiveMetric("both")}
              className={cn(
                "px-2.5 py-1 rounded transition-colors whitespace-nowrap",
                activeMetric === "both"
                  ? "bg-card font-semibold text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Dual View
            </button>
            <button
              onClick={() => setActiveMetric("revenue")}
              className={cn(
                "px-2.5 py-1 rounded transition-colors whitespace-nowrap flex items-center gap-1",
                activeMetric === "revenue"
                  ? "bg-card font-semibold text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: chartTokens.revenue }} />
              Revenue
            </button>
            <button
              onClick={() => setActiveMetric("orders")}
              className={cn(
                "px-2.5 py-1 rounded transition-colors whitespace-nowrap flex items-center gap-1",
                activeMetric === "orders"
                  ? "bg-card font-semibold text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: chartTokens.orders }} />
              Orders
            </button>
          </div>
        </div>

        {/* Aggregate Summary Badges */}
        <div className="flex items-center gap-4 py-3 text-xs border-b border-border/50 text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: chartTokens.revenue }} />
            <span>Total Revenue (INR):</span>
            <span className="font-semibold text-foreground font-mono">
              ₹{totalPeriodRevenue.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: chartTokens.orders }} />
            <span>Total Orders:</span>
            <span className="font-semibold text-foreground font-mono">
              {totalPeriodOrders}
            </span>
          </div>
        </div>

        {/* Chart Canvas */}
        <div className="flex-1 w-full min-h-[300px] sm:min-h-[340px] pt-4">
          {!hasData ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <div className="p-3 rounded-full bg-muted/60 text-muted-foreground mb-2">
                <BarChart2 className="w-6 h-6" />
              </div>
              <p className="text-sm font-semibold text-foreground">No transaction data</p>
              <p className="text-xs text-muted-foreground mt-0.5 max-w-xs">
                No orders or revenue recorded in the {periodLabel.toLowerCase()}. Change the date range to inspect historical activity.
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={timeSeriesData}
                margin={{ top: 12, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="revenueFillGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={chartTokens.revenue} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={chartTokens.revenue} stopOpacity={0.01} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartTokens.grid} />

                {/* X Axis: Dates */}
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: chartTokens.text }}
                  dy={6}
                />

                {/* Left Y Axis: Revenue (₹) */}
                {(activeMetric === "both" || activeMetric === "revenue") && (
                  <YAxis
                    yAxisId="left"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: chartTokens.text }}
                    tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
                    dx={-4}
                  />
                )}

                {/* Right Y Axis: Order Count */}
                {(activeMetric === "both" || activeMetric === "orders") && (
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: chartTokens.orders }}
                    dx={4}
                  />
                )}

                <Tooltip content={<CustomChartTooltip />} />

                {/* Revenue Area Curve */}
                {(activeMetric === "both" || activeMetric === "revenue") && (
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke={chartTokens.revenue}
                    strokeWidth={2}
                    fill="url(#revenueFillGradient)"
                    dot={false}
                    activeDot={{
                      r: 4.5,
                      fill: chartTokens.revenue,
                      stroke: "#FFFFFF",
                      strokeWidth: 2,
                    }}
                  />
                )}

                {/* Orders Bar Column */}
                {(activeMetric === "both" || activeMetric === "orders") && (
                  <Bar
                    yAxisId="right"
                    dataKey="orders"
                    name="Orders"
                    fill={chartTokens.orders}
                    radius={[3, 3, 0, 0]}
                    maxBarSize={20}
                    opacity={activeMetric === "both" ? 0.85 : 1}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* 2. SECONDARY CHART: Leads Pipeline & Stage Flow (Lg: 2 Cols) */}
      <div className="lg:col-span-2 bg-card border border-border rounded-[var(--radius-card,0.5rem)] p-4 sm:p-5 shadow-none flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div>
              <h3 className="text-sm font-semibold text-foreground tracking-tight">
                Leads Pipeline Flow
              </h3>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Active conversion funnel
              </p>
            </div>
            <div className="p-1.5 rounded-md bg-muted text-muted-foreground">
              <Inbox className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Pipeline Stage Distribution Bars */}
          <div className="space-y-3.5 py-4">
            {pipelineData.map((stage) => {
              const maxCount = Math.max(...pipelineData.map((p) => p.count), 1);
              const percentage = Math.round((stage.count / maxCount) * 100);

              return (
                <div key={stage.stage} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground">{stage.stage}</span>
                    <span className="font-mono text-muted-foreground font-semibold num">
                      {stage.count}
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500 ease-out"
                      style={{
                        width: `${Math.max(percentage, 4)}%`,
                        backgroundColor: stage.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pipeline Footer Hint */}
        <div className="pt-3 border-t border-border/60 text-[11px] text-muted-foreground flex items-center justify-between">
          <span>Shared Lead CRM Funnel</span>
          <span className="font-semibold text-foreground">
            {pipelineData.reduce((acc, p) => acc + p.count, 0)} total
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Custom Accessible Tooltip for Recharts
 */
function CustomChartTooltip({ active, payload, label }: any) {
  if (!active || !payload || !payload.length) return null;

  const dataPoint = payload[0]?.payload;

  return (
    <div className="bg-card/95 backdrop-blur-md border border-border rounded-lg p-3 shadow-xl text-xs space-y-1.5 min-w-[150px]">
      <p className="font-semibold text-foreground border-b border-border pb-1">
        {dataPoint?.fullDate || label}
      </p>

      {payload.map((item: any) => {
        const isRevenue = item.dataKey === "revenue";
        return (
          <div key={item.dataKey} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color || item.fill }} />
              {item.name}:
            </span>
            <span className="font-mono font-semibold text-foreground">
              {isRevenue ? `₹${Number(item.value).toLocaleString("en-IN")}` : item.value}
            </span>
          </div>
        );
      })}
    </div>
  );
}
