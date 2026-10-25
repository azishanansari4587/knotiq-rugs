"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Calendar, ChevronDown, Clock } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export type DateRangePreset =
  | "today"
  | "7d"
  | "30d"
  | "this_month"
  | "last_month"
  | "ytd";

interface PresetOption {
  key: DateRangePreset;
  label: string;
  description: string;
}

export const DATE_RANGE_PRESETS: PresetOption[] = [
  { key: "today", label: "Today", description: "Since midnight today" },
  { key: "7d", label: "Last 7 Days", description: "Past 7 calendar days" },
  { key: "30d", label: "Last 30 Days", description: "Standard monthly window" },
  { key: "this_month", label: "This Month", description: "1st of current month to now" },
  { key: "last_month", label: "Last Month", description: "Previous calendar month" },
  { key: "ytd", label: "Year to Date", description: "From Jan 1st to today" },
];

interface DashboardDateRangePickerProps {
  currentPreset?: string;
  dateLabel?: string;
  prevDateLabel?: string;
}

export function DashboardDateRangePicker({
  currentPreset = "30d",
  dateLabel,
  prevDateLabel,
}: DashboardDateRangePickerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeOption =
    DATE_RANGE_PRESETS.find((p) => p.key === currentPreset) ||
    DATE_RANGE_PRESETS[2]; // fallback to 30d

  const handleSelectPreset = (presetKey: DateRangePreset) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    params.set("range", presetKey);
    router.push(`?${params.toString()}`);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs">
      {dateLabel && (
        <span className="hidden lg:inline-flex items-center gap-1.5 text-muted-foreground font-mono">
          <Clock className="w-3.5 h-3.5 text-muted-foreground/70" />
          <span>{dateLabel}</span>
          {prevDateLabel && (
            <span className="text-[11px] text-muted-foreground/60">
              (vs {prevDateLabel})
            </span>
          )}
        </span>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-2 text-xs font-medium border-border bg-card hover:bg-muted/50"
          >
            <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
            <span>{activeOption.label}</span>
            <ChevronDown className="w-3 h-3 text-muted-foreground ml-0.5 opacity-70" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52 p-1">
          {DATE_RANGE_PRESETS.map((preset) => (
            <DropdownMenuItem
              key={preset.key}
              onClick={() => handleSelectPreset(preset.key)}
              className={`flex flex-col items-start gap-0.5 py-1.5 px-2.5 cursor-pointer text-xs ${
                preset.key === currentPreset ? "bg-muted font-semibold text-foreground" : ""
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span>{preset.label}</span>
                {preset.key === currentPreset && (
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                )}
              </div>
              <span className="text-[10px] text-muted-foreground font-normal">
                {preset.description}
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
