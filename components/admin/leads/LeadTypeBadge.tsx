"use client";

import React from "react";
import { LeadType } from "@/types/leads";
import {
    Mail,
    Paintbrush,
    Building2,
    Handshake,
    BookOpen,
} from "lucide-react";

interface LeadTypeBadgeProps {
    type: LeadType;
    showIcon?: boolean;
}

const TYPE_CONFIG: Record<
    LeadType,
    { label: string; icon: any; className: string }
> = {
    inquiry: {
        label: "Inquiry",
        icon: Mail,
        className: "bg-blue-50 text-blue-700 border-blue-200",
    },
    custom_order: {
        label: "Custom Order",
        icon: Paintbrush,
        className: "bg-amber-50 text-amber-800 border-amber-200",
    },
    wholesale: {
        label: "Wholesale",
        icon: Building2,
        className: "bg-indigo-50 text-indigo-700 border-indigo-200",
    },
    trade_application: {
        label: "Trade Application",
        icon: Handshake,
        className: "bg-emerald-50 text-emerald-800 border-emerald-200",
    },
    catalogue_request: {
        label: "Catalogue",
        icon: BookOpen,
        className: "bg-stone-100 text-stone-700 border-stone-200",
    },
};

export const LeadTypeBadge: React.FC<LeadTypeBadgeProps> = ({
    type,
    showIcon = true,
}) => {
    const config = TYPE_CONFIG[type] || TYPE_CONFIG.inquiry;
    const Icon = config.icon;

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium border ${config.className}`}
        >
            {showIcon && <Icon className="w-3 h-3 shrink-0" />}
            <span>{config.label}</span>
        </span>
    );
};
