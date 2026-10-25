import React from "react";
import { cn } from "@/lib/utils";

export type StatusType =
  | "PENDING"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED"
  | "NEW"
  | "UNREAD"
  | "READ"
  | "CONTACTED"
  | "QUOTED"
  | "SAMPLE"
  | "WON"
  | "LOST"
  | "APPROVED"
  | "REJECTED"
  | "UNDER_REVIEW"
  | "SUSPENDED"
  | "IN_PRODUCTION"
  | "COMPLETED"
  | "DRAFT"
  | "PUBLISHED"
  | "ARCHIVED"
  | "ACTIVE"
  | "INACTIVE"
  | "IN_STOCK"
  | "LOW_STOCK"
  | "OUT_OF_STOCK"
  | string;

interface StatusConfig {
  label: string;
  badgeClass: string;
  dotClass: string;
}

const STATUS_CONFIG_MAP: Record<string, StatusConfig> = {
  // --- SUCCESS (Emerald/Green Tints: >= 7:1 Contrast) ---
  DELIVERED: {
    label: "Delivered",
    badgeClass: "bg-[var(--status-success-bg)] text-[var(--status-success)] border-[#C6E6D1]",
    dotClass: "bg-[var(--status-success)]",
  },
  APPROVED: {
    label: "Approved",
    badgeClass: "bg-[var(--status-success-bg)] text-[var(--status-success)] border-[#C6E6D1]",
    dotClass: "bg-[var(--status-success)]",
  },
  COMPLETED: {
    label: "Completed",
    badgeClass: "bg-[var(--status-success-bg)] text-[var(--status-success)] border-[#C6E6D1]",
    dotClass: "bg-[var(--status-success)]",
  },
  WON: {
    label: "Won",
    badgeClass: "bg-[var(--status-success-bg)] text-[var(--status-success)] border-[#C6E6D1]",
    dotClass: "bg-[var(--status-success)]",
  },
  PUBLISHED: {
    label: "Published",
    badgeClass: "bg-[var(--status-success-bg)] text-[var(--status-success)] border-[#C6E6D1]",
    dotClass: "bg-[var(--status-success)]",
  },
  ACTIVE: {
    label: "Active",
    badgeClass: "bg-[var(--status-success-bg)] text-[var(--status-success)] border-[#C6E6D1]",
    dotClass: "bg-[var(--status-success)]",
  },
  IN_STOCK: {
    label: "In Stock",
    badgeClass: "bg-[var(--status-success-bg)] text-[var(--status-success)] border-[#C6E6D1]",
    dotClass: "bg-[var(--status-success)]",
  },

  // --- WARNING (Warm Amber/Ochre Tints: >= 5.2:1 Contrast) ---
  PENDING: {
    label: "Pending",
    badgeClass: "bg-[var(--status-warning-bg)] text-[var(--status-warning)] border-[#F8E2BE]",
    dotClass: "bg-[var(--status-warning)]",
  },
  QUOTED: {
    label: "Quoted",
    badgeClass: "bg-[var(--status-warning-bg)] text-[var(--status-warning)] border-[#F8E2BE]",
    dotClass: "bg-[var(--status-warning)]",
  },
  SAMPLE: {
    label: "Sample Sent",
    badgeClass: "bg-[var(--status-warning-bg)] text-[var(--status-warning)] border-[#F8E2BE]",
    dotClass: "bg-[var(--status-warning)]",
  },
  UNDER_REVIEW: {
    label: "Under Review",
    badgeClass: "bg-[var(--status-warning-bg)] text-[var(--status-warning)] border-[#F8E2BE]",
    dotClass: "bg-[var(--status-warning)]",
  },
  DRAFT: {
    label: "Draft",
    badgeClass: "bg-[var(--status-warning-bg)] text-[var(--status-warning)] border-[#F8E2BE]",
    dotClass: "bg-[var(--status-warning)]",
  },
  LOW_STOCK: {
    label: "Low Stock",
    badgeClass: "bg-[var(--status-warning-bg)] text-[var(--status-warning)] border-[#F8E2BE]",
    dotClass: "bg-[var(--status-warning)]",
  },

  // --- INFO / IN-PROGRESS (Quiet Navy/Blue Tints: >= 7.6:1 Contrast) ---
  PROCESSING: {
    label: "Processing",
    badgeClass: "bg-[var(--status-info-bg)] text-[var(--status-info)] border-[#C8DCF4]",
    dotClass: "bg-[var(--status-info)]",
  },
  IN_PRODUCTION: {
    label: "In Production",
    badgeClass: "bg-[var(--status-info-bg)] text-[var(--status-info)] border-[#C8DCF4]",
    dotClass: "bg-[var(--status-info)]",
  },
  SHIPPED: {
    label: "Shipped",
    badgeClass: "bg-[var(--status-info-bg)] text-[var(--status-info)] border-[#C8DCF4]",
    dotClass: "bg-[var(--status-info)]",
  },
  CONTACTED: {
    label: "Contacted",
    badgeClass: "bg-[var(--status-info-bg)] text-[var(--status-info)] border-[#C8DCF4]",
    dotClass: "bg-[var(--status-info)]",
  },
  NEW: {
    label: "New",
    badgeClass: "bg-[var(--status-info-bg)] text-[var(--status-info)] border-[#C8DCF4]",
    dotClass: "bg-[var(--status-info)]",
  },
  UNREAD: {
    label: "Unread",
    badgeClass: "bg-[var(--status-info-bg)] text-[var(--status-info)] border-[#C8DCF4]",
    dotClass: "bg-[var(--status-info)]",
  },

  // --- DANGER / TERMINATED (Terracotta/Red Tints: >= 7.1:1 Contrast) ---
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "bg-[var(--status-danger-bg)] text-[var(--status-danger)] border-[#FBCACA]",
    dotClass: "bg-[var(--status-danger)]",
  },
  REJECTED: {
    label: "Rejected",
    badgeClass: "bg-[var(--status-danger-bg)] text-[var(--status-danger)] border-[#FBCACA]",
    dotClass: "bg-[var(--status-danger)]",
  },
  LOST: {
    label: "Lost",
    badgeClass: "bg-[var(--status-danger-bg)] text-[var(--status-danger)] border-[#FBCACA]",
    dotClass: "bg-[var(--status-danger)]",
  },
  REFUNDED: {
    label: "Refunded",
    badgeClass: "bg-[var(--status-danger-bg)] text-[var(--status-danger)] border-[#FBCACA]",
    dotClass: "bg-[var(--status-danger)]",
  },
  OUT_OF_STOCK: {
    label: "Out of Stock",
    badgeClass: "bg-[var(--status-danger-bg)] text-[var(--status-danger)] border-[#FBCACA]",
    dotClass: "bg-[var(--status-danger)]",
  },

  // --- NEUTRAL (Warm Sand Muted Tints: >= 4.8:1 Contrast) ---
  ARCHIVED: {
    label: "Archived",
    badgeClass: "bg-[var(--status-neutral-bg)] text-[var(--status-neutral)] border-[var(--border)]",
    dotClass: "bg-[var(--status-neutral)]",
  },
  READ: {
    label: "Read",
    badgeClass: "bg-[var(--status-neutral-bg)] text-[var(--status-neutral)] border-[var(--border)]",
    dotClass: "bg-[var(--status-neutral)]",
  },
  INACTIVE: {
    label: "Inactive",
    badgeClass: "bg-[var(--status-neutral-bg)] text-[var(--status-neutral)] border-[var(--border)]",
    dotClass: "bg-[var(--status-neutral)]",
  },
  SUSPENDED: {
    label: "Suspended",
    badgeClass: "bg-[var(--status-neutral-bg)] text-[var(--status-neutral)] border-[var(--border)]",
    dotClass: "bg-[var(--status-neutral)]",
  },
};

interface StatusBadgeProps {
  status: StatusType;
  showDot?: boolean;
  className?: string;
}

export function StatusBadge({ status, showDot = true, className }: StatusBadgeProps) {
  const normalizedKey = (status || "").toUpperCase().replace(/\s+/g, "_");
  const config =
    STATUS_CONFIG_MAP[normalizedKey] || {
      label: status ? String(status) : "Unknown",
      badgeClass: "bg-[var(--status-neutral-bg)] text-[var(--status-neutral)] border-[var(--border)]",
      dotClass: "bg-[var(--status-neutral)]",
    };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border leading-none tracking-normal select-none transition-colors",
        config.badgeClass,
        className
      )}
      aria-label={`Status: ${config.label}`}
    >
      {showDot && (
        <span
          className={cn("w-1.5 h-1.5 rounded-full shrink-0", config.dotClass)}
          aria-hidden="true"
        />
      )}
      <span>{config.label}</span>
    </span>
  );
}

export default StatusBadge;
