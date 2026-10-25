"use client";

import React, { useState } from "react";
import { PipelineStage, LeadType } from "@/types/leads";
import {
    Sparkles,
    MessageSquare,
    Calculator,
    Layers,
    Trophy,
    XCircle,
    ChevronDown,
    Loader2,
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { updateLeadStage } from "@/actions/leads";

interface PipelineStageBadgeProps {
    leadId: string;
    leadType: LeadType;
    stage: PipelineStage;
    interactive?: boolean;
    onStageUpdated?: (newStage: PipelineStage) => void;
}

const STAGE_CONFIG: Record<
    PipelineStage,
    { label: string; icon: any; className: string }
> = {
    NEW: {
        label: "New",
        icon: Sparkles,
        className: "bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100",
    },
    CONTACTED: {
        label: "Contacted",
        icon: MessageSquare,
        className: "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100",
    },
    QUOTED: {
        label: "Quoted",
        icon: Calculator,
        className: "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100",
    },
    SAMPLE: {
        label: "Sample",
        icon: Layers,
        className: "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100",
    },
    WON: {
        label: "Won",
        icon: Trophy,
        className: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 font-semibold",
    },
    LOST: {
        label: "Lost",
        icon: XCircle,
        className: "bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200",
    },
};

export const PipelineStageBadge: React.FC<PipelineStageBadgeProps> = ({
    leadId,
    leadType,
    stage: currentStage,
    interactive = true,
    onStageUpdated,
}) => {
    const [stage, setStage] = useState<PipelineStage>(currentStage);
    const [isLoading, setIsLoading] = useState(false);

    const config = STAGE_CONFIG[stage] || STAGE_CONFIG.NEW;
    const Icon = config.icon;

    const handleSelectStage = async (nextStage: PipelineStage) => {
        if (nextStage === stage || isLoading) return;
        setIsLoading(true);
        try {
            const res = await updateLeadStage(leadId, leadType, nextStage);
            if (res.success) {
                setStage(nextStage);
                onStageUpdated?.(nextStage);
                toast.success(res.message);
            } else {
                toast.error(res.message || "Failed to update stage");
            }
        } catch {
            toast.error("An error occurred while updating stage.");
        } finally {
            setIsLoading(false);
        }
    };

    if (!interactive) {
        return (
            <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${config.className}`}
            >
                <Icon className="w-3.5 h-3.5" />
                {config.label}
            </span>
        );
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild disabled={isLoading}>
                <button
                    type="button"
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${config.className}`}
                >
                    {isLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                        <Icon className="w-3.5 h-3.5" />
                    )}
                    <span>{config.label}</span>
                    <ChevronDown className="w-3 h-3 opacity-60 ml-0.5" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-36 p-1">
                {(Object.keys(STAGE_CONFIG) as PipelineStage[]).map((stg) => {
                    const itemConf = STAGE_CONFIG[stg];
                    const ItemIcon = itemConf.icon;
                    return (
                        <DropdownMenuItem
                            key={stg}
                            onClick={() => handleSelectStage(stg)}
                            className="flex items-center gap-2 text-xs py-1.5 cursor-pointer"
                        >
                            <ItemIcon className="w-3.5 h-3.5" />
                            <span>{itemConf.label}</span>
                            {stage === stg && (
                                <span className="ml-auto text-[10px] text-muted-foreground">✓</span>
                            )}
                        </DropdownMenuItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};
