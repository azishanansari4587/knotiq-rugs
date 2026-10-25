"use client";

import React from "react";
import { LeadActivityItem } from "@/types/leads";
import { format } from "date-fns";
import {
    Clock,
    Send,
    MessageSquare,
    Sparkles,
    CheckCircle2,
    XCircle,
    HelpCircle,
    UserCheck,
    Layers,
    FileText,
} from "lucide-react";

interface ActivityTimelineProps {
    activities: LeadActivityItem[];
}

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({ activities }) => {
    if (!activities || activities.length === 0) {
        return (
            <div className="text-center py-8 text-stone-400 text-xs">
                No activity records logged yet.
            </div>
        );
    }

    const getActivityIcon = (action: string) => {
        switch (action) {
            case "CREATED":
                return <Sparkles className="w-3.5 h-3.5 text-blue-600" />;
            case "STAGE_CHANGE":
                return <Layers className="w-3.5 h-3.5 text-indigo-600" />;
            case "NOTE_ADDED":
                return <MessageSquare className="w-3.5 h-3.5 text-stone-600" />;
            case "REPLY_SENT":
                return <Send className="w-3.5 h-3.5 text-emerald-600" />;
            case "APPROVE":
                return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />;
            case "REJECT":
                return <XCircle className="w-3.5 h-3.5 text-rose-600" />;
            case "REQUEST_INFO":
                return <HelpCircle className="w-3.5 h-3.5 text-amber-600" />;
            case "OWNER_ASSIGN":
                return <UserCheck className="w-3.5 h-3.5 text-purple-600" />;
            default:
                return <Clock className="w-3.5 h-3.5 text-stone-500" />;
        }
    };

    const getActivityBadgeClass = (action: string) => {
        switch (action) {
            case "APPROVE":
                return "bg-emerald-100 border-emerald-300 text-emerald-800";
            case "REJECT":
                return "bg-rose-100 border-rose-300 text-rose-800";
            case "REQUEST_INFO":
                return "bg-amber-100 border-amber-300 text-amber-800";
            case "REPLY_SENT":
                return "bg-emerald-50 border-emerald-200 text-emerald-800";
            default:
                return "bg-stone-100 border-stone-200 text-stone-700";
        }
    };

    return (
        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-stone-200">
            {activities.map((act) => {
                const formattedDate = format(new Date(act.createdAt), "dd MMM yyyy, h:mm a");

                return (
                    <div key={act.id} className="relative group text-xs">
                        {/* Timeline Node Icon */}
                        <div className="absolute -left-6 top-0.5 flex items-center justify-center w-5 h-5 rounded-full bg-white border border-stone-300 shadow-xs">
                            {getActivityIcon(act.action)}
                        </div>

                        {/* Activity Card */}
                        <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${getActivityBadgeClass(
                                        act.action
                                    )}`}
                                >
                                    {act.action.replace(/_/g, " ")}
                                </span>
                                <span className="text-stone-700 font-medium">{act.performedBy}</span>
                                <span className="text-stone-400 text-[11px] ml-auto">{formattedDate}</span>
                            </div>

                            {act.note && (
                                <div className="p-2.5 bg-stone-50 rounded border border-stone-200/80 text-stone-800 whitespace-pre-wrap leading-relaxed mt-1">
                                    {act.note}
                                </div>
                            )}

                            {act.metadata?.channel && (
                                <div className="text-[11px] text-stone-500 flex items-center gap-2">
                                    <span>Channel: <strong className="uppercase">{act.metadata.channel}</strong></span>
                                    {act.metadata.templateName && (
                                        <span>• Template: {act.metadata.templateName}</span>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
