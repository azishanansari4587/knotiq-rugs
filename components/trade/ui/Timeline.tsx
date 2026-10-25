"use client";

import React from "react";
import { Check, Clock, AlertCircle } from "lucide-react";

export type TimelineStepStatus = "COMPLETED" | "CURRENT" | "UPCOMING" | "ERROR";

export interface TimelineStep {
  id: string;
  title: string;
  description?: string;
  timestamp?: string;
  status: TimelineStepStatus;
  meta?: React.ReactNode;
}

interface TimelineProps {
  steps: TimelineStep[];
  orientation?: "vertical" | "horizontal";
  className?: string;
}

export function Timeline({
  steps,
  orientation = "vertical",
  className = "",
}: TimelineProps) {
  if (orientation === "horizontal") {
    return (
      <div className={`overflow-x-auto no-scrollbar py-2 ${className}`}>
        <div className="flex items-start min-w-[500px] justify-between relative">
          {/* Horizontal Connecting Line */}
          <div className="absolute top-4 left-6 right-6 h-0.5 bg-stone-200 dark:bg-stone-800 -z-0" />

          {steps.map((step) => {
            const isCompleted = step.status === "COMPLETED";
            const isCurrent = step.status === "CURRENT";
            const isError = step.status === "ERROR";

            return (
              <div key={step.id} className="flex-1 flex flex-col items-center text-center px-2 relative z-10">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                    isCompleted
                      ? "bg-emerald-600 text-white shadow-xs"
                      : isCurrent
                      ? "bg-amber-600 text-white ring-4 ring-amber-100 dark:ring-amber-950 animate-pulse shadow-xs"
                      : isError
                      ? "bg-rose-600 text-white shadow-xs"
                      : "bg-white dark:bg-stone-900 border-2 border-stone-300 dark:border-stone-700 text-stone-400"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  ) : isCurrent ? (
                    <Clock className="w-4 h-4" />
                  ) : isError ? (
                    <AlertCircle className="w-4 h-4" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-stone-300 dark:bg-stone-700" />
                  )}
                </div>

                <div className="mt-2.5 space-y-0.5">
                  <p
                    className={`text-xs font-semibold ${
                      isCurrent
                        ? "text-amber-800 dark:text-amber-400"
                        : isCompleted
                        ? "text-stone-900 dark:text-stone-100"
                        : "text-stone-400 dark:text-stone-500"
                    }`}
                  >
                    {step.title}
                  </p>
                  {step.timestamp && (
                    <p className="text-[10px] text-stone-400 dark:text-stone-500 font-mono">
                      {step.timestamp}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Vertical Timeline
  return (
    <div className={`space-y-6 relative pl-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-stone-200 dark:before:bg-stone-800 ${className}`}>
      {steps.map((step) => {
        const isCompleted = step.status === "COMPLETED";
        const isCurrent = step.status === "CURRENT";
        const isError = step.status === "ERROR";

        return (
          <div key={step.id} className="relative group">
            {/* Step Node */}
            <div
              className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                isCompleted
                  ? "bg-emerald-600 text-white"
                  : isCurrent
                  ? "bg-amber-600 text-white ring-4 ring-amber-100 dark:ring-amber-950 animate-pulse"
                  : isError
                  ? "bg-rose-600 text-white"
                  : "bg-white dark:bg-stone-900 border-2 border-stone-300 dark:border-stone-700 text-stone-400"
              }`}
            >
              {isCompleted ? (
                <Check className="w-3 h-3 stroke-[3]" />
              ) : isCurrent ? (
                <div className="w-1.5 h-1.5 rounded-full bg-white" />
              ) : isError ? (
                <AlertCircle className="w-3 h-3" />
              ) : null}
            </div>

            {/* Step Body */}
            <div className="space-y-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4
                  className={`text-xs font-semibold ${
                    isCurrent
                      ? "text-amber-800 dark:text-amber-400 font-bold"
                      : isCompleted
                      ? "text-stone-900 dark:text-stone-100"
                      : "text-stone-500 dark:text-stone-400"
                  }`}
                >
                  {step.title}
                </h4>
                {step.timestamp && (
                  <span className="text-[10px] text-stone-400 dark:text-stone-500 font-mono">
                    {step.timestamp}
                  </span>
                )}
              </div>

              {step.description && (
                <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                  {step.description}
                </p>
              )}

              {step.meta && <div className="mt-2">{step.meta}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
