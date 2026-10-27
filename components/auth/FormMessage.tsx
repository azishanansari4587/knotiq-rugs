"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from "lucide-react";

interface FormMessageProps {
  type?: "error" | "success" | "info" | "warning";
  message: string | null | undefined;
  className?: string;
}

export default function FormMessage({
  type = "error",
  message,
  className = "",
}: FormMessageProps) {
  if (!message) return null;

  const styles = {
    error: {
      bg: "bg-red-50/80 border-red-200 text-red-900",
      icon: <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />,
    },
    success: {
      bg: "bg-emerald-50/80 border-emerald-200 text-emerald-950",
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />,
    },
    warning: {
      bg: "bg-amber-50/80 border-amber-200 text-amber-950",
      icon: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />,
    },
    info: {
      bg: "bg-blue-50/80 border-blue-200 text-blue-950",
      icon: <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />,
    },
  }[type];

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      aria-live="polite"
      className={`flex items-start gap-2.5 p-3.5 rounded-lg border text-xs sm:text-sm leading-relaxed ${styles.bg} ${className}`}
    >
      {styles.icon}
      <div className="flex-1 break-words">{message}</div>
    </div>
  );
}
