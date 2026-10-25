"use client";

import React from "react";
import { SlaStatus } from "@/types/leads";
import { Clock, AlertTriangle, AlertCircle, CheckCircle2 } from "lucide-react";

interface SlaBadgeProps {
    status: SlaStatus;
    hoursRemaining: number;
    hoursSinceCreated: number;
    showDetails?: boolean;
}

export const SlaBadge: React.FC<SlaBadgeProps> = ({
    status,
    hoursRemaining,
    hoursSinceCreated,
    showDetails = false,
}) => {
    switch (status) {
        case "REPLIED":
            return (
                <span
                    role="status"
                    aria-label={`First reply SLA: Replied ${hoursSinceCreated} hours ago`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200"
                >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Replied</span>
                    {showDetails && <span className="text-[10px] text-emerald-600/80">({hoursSinceCreated}h ago)</span>}
                </span>
            );

        case "BREACHED":
            return (
                <span
                    role="status"
                    aria-label={`First reply SLA: Overdue by ${hoursSinceCreated} hours`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-300 animate-pulse"
                >
                    <AlertCircle className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
                    <span>SLA Breached</span>
                    <span className="text-[10px] font-normal text-rose-600">({hoursSinceCreated}h elapsed)</span>
                </span>
            );

        case "WARNING":
            return (
                <span
                    role="status"
                    aria-label={`First reply SLA warning: ${hoursRemaining} hours remaining`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-300"
                >
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                    <span>Due Soon</span>
                    <span className="text-[10px] font-normal text-amber-700">({hoursRemaining}h left)</span>
                </span>
            );

        case "HEALTHY":
        default:
            return (
                <span
                    role="status"
                    aria-label={`First reply SLA healthy: ${hoursRemaining} hours remaining`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-700 border border-stone-200"
                >
                    <Clock className="w-3.5 h-3.5 text-stone-500" aria-hidden="true" />
                    <span>24h SLA</span>
                    <span className="text-[10px] text-stone-500">({hoursRemaining}h left)</span>
                </span>
            );
    }
};
