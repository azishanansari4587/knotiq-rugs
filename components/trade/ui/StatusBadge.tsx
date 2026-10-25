"use client";

import React from "react";

export type StatusCategory =
  | "application"
  | "quote"
  | "order"
  | "invoice"
  | "hold"
  | "memo"
  | "milestone"
  | "general";

interface StatusBadgeConfig {
  label: string;
  className: string;
  dotColor: string;
  pulse?: boolean;
}

// Single centralized mapping for all status codes across applications, quotes, orders, invoices, holds, memos
const STATUS_REGISTRY: Record<string, StatusBadgeConfig> = {
  // --- Trade Applications ---
  PENDING: {
    label: "Under Review",
    className: "bg-amber-50 text-amber-900 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
    dotColor: "bg-amber-500",
    pulse: true,
  },
  UNDER_REVIEW: {
    label: "Committee Review",
    className: "bg-amber-50 text-amber-900 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
    dotColor: "bg-amber-500",
    pulse: true,
  },
  INFO_REQUESTED: {
    label: "More Info Needed",
    className: "bg-orange-50 text-orange-900 border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800",
    dotColor: "bg-orange-500",
    pulse: true,
  },
  WAITLISTED: {
    label: "Waitlisted",
    className: "bg-purple-50 text-purple-900 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800",
    dotColor: "bg-purple-500",
  },
  APPROVED: {
    label: "Approved Partner",
    className: "bg-emerald-50 text-emerald-900 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
    dotColor: "bg-emerald-600",
  },
  ACTIVE: {
    label: "Active",
    className: "bg-emerald-50 text-emerald-900 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
    dotColor: "bg-emerald-600",
  },
  REJECTED: {
    label: "Declined",
    className: "bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800",
    dotColor: "bg-rose-600",
  },
  SUSPENDED: {
    label: "Suspended",
    className: "bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800",
    dotColor: "bg-rose-600",
  },
  EMAIL_UNVERIFIED: {
    label: "Email Unverified",
    className: "bg-stone-100 text-stone-800 border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700",
    dotColor: "bg-stone-500",
  },

  // --- Quotes ---
  DRAFT: {
    label: "Draft",
    className: "bg-stone-100 text-stone-800 border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700",
    dotColor: "bg-stone-400",
  },
  SENT: {
    label: "Awaiting Review",
    className: "bg-blue-50 text-blue-900 border-blue-200/80 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800",
    dotColor: "bg-blue-600",
    pulse: true,
  },
  REVISION_REQUESTED: {
    label: "Revision Requested",
    className: "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
    dotColor: "bg-amber-500",
  },
  ACCEPTED: {
    label: "Accepted",
    className: "bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
    dotColor: "bg-emerald-600",
  },
  DECLINED: {
    label: "Quote Declined",
    className: "bg-stone-100 text-stone-700 border-stone-200 dark:bg-stone-800/80 dark:text-stone-400 dark:border-stone-700",
    dotColor: "bg-stone-400",
  },
  EXPIRED: {
    label: "Expired",
    className: "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800",
    dotColor: "bg-rose-500",
  },

  // --- Orders ---
  CONFIRMED: {
    label: "Order Confirmed",
    className: "bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
    dotColor: "bg-emerald-600",
  },
  IN_PRODUCTION: {
    label: "On Loom",
    className: "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
    dotColor: "bg-amber-500",
    pulse: true,
  },
  QC_INSPECTION: {
    label: "Atelier QC",
    className: "bg-purple-50 text-purple-900 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800",
    dotColor: "bg-purple-600",
    pulse: true,
  },
  READY_TO_SHIP: {
    label: "Ready to Ship",
    className: "bg-indigo-50 text-indigo-900 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800",
    dotColor: "bg-indigo-600",
  },
  SHIPPED: {
    label: "Dispatched",
    className: "bg-sky-50 text-sky-900 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800",
    dotColor: "bg-sky-600",
  },
  DELIVERED: {
    label: "Delivered",
    className: "bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
    dotColor: "bg-emerald-600",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-stone-100 text-stone-600 border-stone-200 dark:bg-stone-800 dark:text-stone-400 dark:border-stone-700",
    dotColor: "bg-stone-400",
  },

  // --- Invoices & Finance ---
  ISSUED: {
    label: "Payment Due",
    className: "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
    dotColor: "bg-amber-500",
  },
  PARTIALLY_PAID: {
    label: "Partially Paid",
    className: "bg-blue-50 text-blue-900 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800",
    dotColor: "bg-blue-500",
  },
  PAID: {
    label: "Paid in Full",
    className: "bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
    dotColor: "bg-emerald-600",
  },
  OVERDUE: {
    label: "Payment Overdue",
    className: "bg-rose-50 text-rose-900 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800",
    dotColor: "bg-rose-600",
    pulse: true,
  },
  PENDING_VERIFICATION: {
    label: "Remittance Verifying",
    className: "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
    dotColor: "bg-amber-500",
    pulse: true,
  },

  // --- Approvals & Memos ---
  ACTIVE_LOAN: {
    label: "Active Memo Loan",
    className: "bg-purple-50 text-purple-900 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800",
    dotColor: "bg-purple-600",
  },
  RETURN_REQUESTED: {
    label: "Return In Progress",
    className: "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
    dotColor: "bg-amber-500",
  },
  RETURNED: {
    label: "Restocked at Atelier",
    className: "bg-stone-100 text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700",
    dotColor: "bg-stone-400",
  },
  CONVERTED_TO_PURCHASE: {
    label: "Sold / Converted",
    className: "bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
    dotColor: "bg-emerald-600",
  },
  RELEASED: {
    label: "Released",
    className: "bg-stone-100 text-stone-600 border-stone-200 dark:bg-stone-800 dark:text-stone-400 dark:border-stone-700",
    dotColor: "bg-stone-400",
  },
};

export { STATUS_REGISTRY };

export function getStatusConfig(status: string): StatusBadgeConfig {
  const normalizedKey = (status || "").trim().toUpperCase().replace(/[\s-]/g, "_");
  return STATUS_REGISTRY[normalizedKey] || {
    label: (status || "Unknown").replace(/_/g, " "),
    className: "bg-stone-100 text-stone-800 border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700",
    dotColor: "bg-stone-400",
    pulse: false,
  };
}

interface StatusBadgeProps {
  status: string;
  category?: StatusCategory;
  customLabel?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function StatusBadge({
  status,
  customLabel,
  size = "md",
  className = "",
}: StatusBadgeProps) {
  const config = getStatusConfig(status);

  const sizeStyles = {
    sm: "px-2 py-0.5 text-[10px] gap-1.5",
    md: "px-2.5 py-1 text-[11px] gap-1.5",
    lg: "px-3 py-1.5 text-xs gap-2",
  }[size];

  const dotSize = {
    sm: "w-1.5 h-1.5",
    md: "w-2 h-2",
    lg: "w-2.5 h-2.5",
  }[size];

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium tracking-wide border shadow-2xs whitespace-nowrap select-none transition-colors ${sizeStyles} ${config.className} ${className}`}
    >
      <span
        className={`rounded-full shrink-0 ${dotSize} ${config.dotColor} ${
          config.pulse ? "animate-pulse" : ""
        }`}
        aria-hidden="true"
      />
      <span>{customLabel || config.label}</span>
    </span>
  );
}
