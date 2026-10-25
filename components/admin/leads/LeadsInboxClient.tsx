"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
    UnifiedLead,
    LeadType,
    PipelineStage,
    SlaStatus,
    LeadStats,
    LeadAttachment,
} from "@/types/leads";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LeadTypeBadge } from "./LeadTypeBadge";
import { PipelineStageBadge } from "./PipelineStageBadge";
import { SlaBadge } from "./SlaBadge";
import { ReplyTemplatesModal } from "./ReplyTemplatesModal";
import { AttachmentPreviewModal } from "./AttachmentPreviewModal";
import { TradeActionModal } from "./TradeActionModal";
import {
    Search,
    Filter,
    UserCheck,
    MessageCircle,
    Mail,
    ChevronRight,
    Paperclip,
    AlertCircle,
    Inbox,
    Sparkles,
    CheckCircle2,
    Clock,
    X,
} from "lucide-react";
import { assignLeadOwner } from "@/actions/leads";
import { toast } from "sonner";
import { format } from "date-fns";

import { useDebounce } from "@/hooks/use-debounce";

interface LeadsInboxClientProps {
    initialLeads: UnifiedLead[];
    initialStats: LeadStats;
}

const OWNERS_LIST = [
    "Unassigned",
    "Sarah Concierge",
    "Bhadohi Master Atelier",
    "Aamir Trade Director",
    "Tariq Custom Designer",
];

export const LeadsInboxClient: React.FC<LeadsInboxClientProps> = ({
    initialLeads,
    initialStats,
}) => {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Read initial filters from URL params if present
    const paramType = searchParams.get("type") as LeadType | null;

    const [leads, setLeads] = useState<UnifiedLead[]>(initialLeads);
    const [selectedType, setSelectedType] = useState<string>(paramType || "all");
    const [selectedStage, setSelectedStage] = useState<string>("all");
    const [selectedSla, setSelectedSla] = useState<string>("all");
    const [searchQuery, setSearchQuery] = useState<string>("");
    const debouncedSearch = useDebounce(searchQuery, 250);

    // Active interactive modals
    const [replyingLead, setReplyingLead] = useState<UnifiedLead | null>(null);
    const [previewAttachment, setPreviewAttachment] = useState<LeadAttachment | null>(null);
    const [tradeModal, setTradeModal] = useState<{
        lead: UnifiedLead;
        action: "APPROVE" | "REJECT" | "REQUEST_INFO";
    } | null>(null);

    // Filter leads client-side with debounced search
    const filteredLeads = useMemo(() => {
        return leads.filter((lead) => {
            if (selectedType !== "all" && lead.type !== selectedType) {
                return false;
            }
            if (selectedStage !== "all" && lead.stage !== selectedStage) {
                return false;
            }
            if (selectedSla !== "all" && lead.slaStatus !== selectedSla) {
                return false;
            }
            if (debouncedSearch.trim()) {
                const q = debouncedSearch.toLowerCase().trim();
                const matchName = lead.contactName.toLowerCase().includes(q);
                const matchEmail = lead.contactEmail.toLowerCase().includes(q);
                const matchPhone = lead.contactPhone?.toLowerCase().includes(q) || false;
                const matchCompany = lead.companyName?.toLowerCase().includes(q) || false;
                const matchTitle = lead.title.toLowerCase().includes(q);
                if (!matchName && !matchEmail && !matchPhone && !matchCompany && !matchTitle) {
                    return false;
                }
            }
            return true;
        });
    }, [leads, selectedType, selectedStage, selectedSla, debouncedSearch]);

    const handleAssignOwner = async (leadId: string, leadType: LeadType, newOwner: string) => {
        try {
            const res = await assignLeadOwner(leadId, leadType, newOwner);
            if (res.success) {
                toast.success(res.message);
                setLeads((prev) =>
                    prev.map((l) => (l.id === leadId ? { ...l, owner: newOwner } : l))
                );
            } else {
                toast.error(res.message || "Failed to assign owner.");
            }
        } catch {
            toast.error("Failed to assign owner.");
        }
    };

    const handleStageUpdated = (leadId: string, nextStage: PipelineStage) => {
        setLeads((prev) =>
            prev.map((l) => (l.id === leadId ? { ...l, stage: nextStage } : l))
        );
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <PageHeader
                title="Leads & Inquiries CRM"
                description="Unified pipeline for customer inquiries, custom commissions, wholesale quotes, trade applications, and catalogue requests."
                badge={
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wider bg-amber-500/10 text-amber-800 border border-amber-500/20">
                        <Inbox className="w-3.5 h-3.5" />
                        CRM Pipeline
                    </span>
                }
            />

            {/* Stat Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="p-3.5 bg-white border border-stone-200 rounded-lg shadow-2xs">
                    <span className="text-[11px] text-stone-500 font-medium uppercase tracking-wider block">
                        Total Leads
                    </span>
                    <span className="text-xl font-serif font-bold text-stone-900 mt-1 block">
                        {initialStats.total}
                    </span>
                </div>

                <div className="p-3.5 bg-sky-50/60 border border-sky-200/80 rounded-lg shadow-2xs">
                    <span className="text-[11px] text-sky-800 font-medium uppercase tracking-wider block flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-sky-600" />
                        New Inbound
                    </span>
                    <span className="text-xl font-serif font-bold text-sky-900 mt-1 block">
                        {initialStats.newCount}
                    </span>
                </div>

                <div className="p-3.5 bg-indigo-50/60 border border-indigo-200/80 rounded-lg shadow-2xs">
                    <span className="text-[11px] text-indigo-800 font-medium uppercase tracking-wider block">
                        In Pipeline
                    </span>
                    <span className="text-xl font-serif font-bold text-indigo-900 mt-1 block">
                        {initialStats.inProgressCount}
                    </span>
                </div>

                <div className="p-3.5 bg-emerald-50/60 border border-emerald-200/80 rounded-lg shadow-2xs">
                    <span className="text-[11px] text-emerald-800 font-medium uppercase tracking-wider block flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Won / Closed
                    </span>
                    <span className="text-xl font-serif font-bold text-emerald-900 mt-1 block">
                        {initialStats.wonCount}
                    </span>
                </div>

                <div
                    onClick={() => setSelectedSla("WARNING")}
                    className={`p-3.5 rounded-lg border shadow-2xs cursor-pointer transition-all ${
                        selectedSla === "WARNING"
                            ? "bg-amber-100 border-amber-400 ring-2 ring-amber-400/20"
                            : "bg-amber-50/60 border-amber-200/80 hover:bg-amber-100/60"
                    }`}
                >
                    <span className="text-[11px] text-amber-800 font-medium uppercase tracking-wider block flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-600" />
                        SLA Due Soon
                    </span>
                    <span className="text-xl font-serif font-bold text-amber-900 mt-1 block">
                        {initialStats.slaWarningCount}
                    </span>
                </div>

                <div
                    onClick={() => setSelectedSla("BREACHED")}
                    className={`p-3.5 rounded-lg border shadow-2xs cursor-pointer transition-all ${
                        selectedSla === "BREACHED"
                            ? "bg-rose-100 border-rose-400 ring-2 ring-rose-400/20"
                            : "bg-rose-50/60 border-rose-200/80 hover:bg-rose-100/60"
                    }`}
                >
                    <span className="text-[11px] text-rose-800 font-medium uppercase tracking-wider block flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 text-rose-600" />
                        SLA Overdue
                    </span>
                    <span className="text-xl font-serif font-bold text-rose-900 mt-1 block">
                        {initialStats.slaBreachedCount}
                    </span>
                </div>
            </div>

            {/* Type Filters & Search */}
            <div className="bg-white border border-stone-200 rounded-lg p-3 space-y-3 shadow-2xs">
                {/* Type Filter Buttons */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    <button
                        type="button"
                        onClick={() => setSelectedType("all")}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                            selectedType === "all"
                                ? "bg-stone-900 text-white"
                                : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                        }`}
                    >
                        All Leads ({initialStats.total})
                    </button>

                    <button
                        type="button"
                        onClick={() => setSelectedType("inquiry")}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                            selectedType === "inquiry"
                                ? "bg-blue-600 text-white"
                                : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                        }`}
                    >
                        Inquiries ({initialStats.byType.inquiry})
                    </button>

                    <button
                        type="button"
                        onClick={() => setSelectedType("custom_order")}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                            selectedType === "custom_order"
                                ? "bg-amber-600 text-white"
                                : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                        }`}
                    >
                        Custom Orders ({initialStats.byType.custom_order})
                    </button>

                    <button
                        type="button"
                        onClick={() => setSelectedType("wholesale")}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                            selectedType === "wholesale"
                                ? "bg-indigo-600 text-white"
                                : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                        }`}
                    >
                        Wholesale ({initialStats.byType.wholesale})
                    </button>

                    <button
                        type="button"
                        onClick={() => setSelectedType("trade_application")}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                            selectedType === "trade_application"
                                ? "bg-emerald-700 text-white"
                                : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                        }`}
                    >
                        Trade Applications ({initialStats.byType.trade_application})
                    </button>

                    <button
                        type="button"
                        onClick={() => setSelectedType("catalogue_request")}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                            selectedType === "catalogue_request"
                                ? "bg-stone-700 text-white"
                                : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                        }`}
                    >
                        Catalogue Requests ({initialStats.byType.catalogue_request})
                    </button>
                </div>

                {/* Search & Sub-filters */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1 border-t border-stone-100">
                    <div className="relative flex-1">
                        <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-stone-400" />
                        <Input
                            placeholder="Search by contact name, company, email, phone, or title..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 h-9 text-xs border-stone-200"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                className="absolute right-2.5 top-2.5 text-stone-400 hover:text-stone-600"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Pipeline Stage Select */}
                        <Select value={selectedStage} onValueChange={setSelectedStage}>
                            <SelectTrigger className="h-9 w-36 text-xs border-stone-200">
                                <SelectValue placeholder="All Stages" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all" className="text-xs">All Stages</SelectItem>
                                <SelectItem value="NEW" className="text-xs">New</SelectItem>
                                <SelectItem value="CONTACTED" className="text-xs">Contacted</SelectItem>
                                <SelectItem value="QUOTED" className="text-xs">Quoted</SelectItem>
                                <SelectItem value="SAMPLE" className="text-xs">Sample</SelectItem>
                                <SelectItem value="WON" className="text-xs">Won</SelectItem>
                                <SelectItem value="LOST" className="text-xs">Lost</SelectItem>
                            </SelectContent>
                        </Select>

                        {/* SLA Filter */}
                        <Select value={selectedSla} onValueChange={setSelectedSla}>
                            <SelectTrigger className="h-9 w-36 text-xs border-stone-200">
                                <SelectValue placeholder="All SLA" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all" className="text-xs">All SLA Statuses</SelectItem>
                                <SelectItem value="HEALTHY" className="text-xs">SLA Healthy</SelectItem>
                                <SelectItem value="WARNING" className="text-xs">Due Soon (12h-24h)</SelectItem>
                                <SelectItem value="BREACHED" className="text-xs">Overdue (&gt;24h)</SelectItem>
                                <SelectItem value="REPLIED" className="text-xs">Replied</SelectItem>
                            </SelectContent>
                        </Select>

                        {(selectedStage !== "all" || selectedSla !== "all" || searchQuery) && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setSelectedStage("all");
                                    setSelectedSla("all");
                                    setSearchQuery("");
                                }}
                                className="h-9 text-xs text-stone-500 hover:text-stone-800"
                            >
                                Reset
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {/* Leads Table */}
            <div className="bg-white border border-stone-200 rounded-lg overflow-hidden shadow-2xs">
                {filteredLeads.length === 0 ? (
                    <div className="py-16 text-center space-y-3">
                        <Inbox className="w-10 h-10 text-stone-300 mx-auto" />
                        <h4 className="text-sm font-medium text-stone-800">No leads found</h4>
                        <p className="text-xs text-stone-500 max-w-sm mx-auto">
                            No records matching the selected filters. Try adjusting your search or stage criteria.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-stone-50/80 text-stone-500 font-medium border-b border-stone-200">
                                <tr>
                                    <th className="py-3 px-4">Lead / Source</th>
                                    <th className="py-3 px-4">Contact</th>
                                    <th className="py-3 px-4">Pipeline Stage</th>
                                    <th className="py-3 px-4">Owner</th>
                                    <th className="py-3 px-4">First-Reply SLA</th>
                                    <th className="py-3 px-4">Received</th>
                                    <th className="py-3 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                                {filteredLeads.map((lead) => {
                                    const createdFormatted = format(new Date(lead.createdAt), "dd MMM, h:mm a");

                                    return (
                                        <tr
                                            key={`${lead.type}-${lead.id}`}
                                            className="hover:bg-stone-50/60 transition-colors group"
                                        >
                                            {/* Lead / Source */}
                                            <td className="py-3.5 px-4">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-1.5">
                                                        <LeadTypeBadge type={lead.type} />
                                                        {lead.attachments.length > 0 && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setPreviewAttachment(lead.attachments[0])}
                                                                className="inline-flex items-center gap-0.5 text-[10px] text-stone-500 hover:text-stone-800 cursor-pointer"
                                                                title="View attachments"
                                                            >
                                                                <Paperclip className="w-3 h-3" />
                                                                <span>{lead.attachments.length}</span>
                                                            </button>
                                                        )}
                                                    </div>
                                                    <Link
                                                        href={`/admin/leads/${lead.id}?type=${lead.type}`}
                                                        className="font-medium text-stone-900 hover:text-amber-700 line-clamp-1 block"
                                                    >
                                                        {lead.title}
                                                    </Link>
                                                    {lead.companyName && (
                                                        <span className="text-[11px] text-stone-500 block truncate">
                                                            {lead.companyName}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Contact */}
                                            <td className="py-3.5 px-4">
                                                <div className="space-y-0.5">
                                                    <span className="font-semibold text-stone-900 block">
                                                        {lead.contactName}
                                                    </span>
                                                    <span className="text-[11px] text-stone-500 block truncate max-w-[180px]">
                                                        {lead.contactEmail}
                                                    </span>
                                                    {lead.contactPhone && (
                                                        <span className="text-[11px] text-stone-400 block font-mono">
                                                            {lead.contactPhone}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Pipeline Stage */}
                                            <td className="py-3.5 px-4">
                                                <PipelineStageBadge
                                                    leadId={lead.id}
                                                    leadType={lead.type}
                                                    stage={lead.stage}
                                                    onStageUpdated={(next) => handleStageUpdated(lead.id, next)}
                                                />
                                            </td>

                                            {/* Owner */}
                                            <td className="py-3.5 px-4">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <button
                                                            type="button"
                                                            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] border border-stone-200 text-stone-700 bg-white hover:bg-stone-50 cursor-pointer"
                                                        >
                                                            <UserCheck className="w-3 h-3 text-stone-400" />
                                                            <span className="truncate max-w-[100px]">{lead.owner}</span>
                                                        </button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="start" className="w-44 text-xs">
                                                        {OWNERS_LIST.map((ownerName) => (
                                                            <DropdownMenuItem
                                                                key={ownerName}
                                                                onClick={() => handleAssignOwner(lead.id, lead.type, ownerName)}
                                                                className="text-xs cursor-pointer"
                                                            >
                                                                {ownerName}
                                                                {lead.owner === ownerName && (
                                                                    <span className="ml-auto text-[10px] text-muted-foreground">✓</span>
                                                                )}
                                                            </DropdownMenuItem>
                                                        ))}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </td>

                                            {/* First-Reply SLA */}
                                            <td className="py-3.5 px-4">
                                                <SlaBadge
                                                    status={lead.slaStatus}
                                                    hoursRemaining={lead.slaHoursRemaining}
                                                    hoursSinceCreated={lead.hoursSinceCreated}
                                                />
                                            </td>

                                            {/* Received Date */}
                                            <td className="py-3.5 px-4 text-stone-500 text-[11px] whitespace-nowrap">
                                                {createdFormatted}
                                            </td>

                                            {/* Actions */}
                                            <td className="py-3.5 px-4 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    {/* Quick Reply (WhatsApp / Email) */}
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setReplyingLead(lead)}
                                                        className="h-7 px-2 text-xs gap-1 text-stone-700 hover:text-amber-800 border-stone-200"
                                                        title="Quick Reply via Email or WhatsApp"
                                                    >
                                                        <MessageCircle className="w-3 h-3 text-emerald-600" />
                                                        <span>Reply</span>
                                                    </Button>

                                                    {/* Trade Application Fast Actions */}
                                                    {lead.type === "trade_application" && lead.rawDetails.status === "PENDING" && (
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => setTradeModal({ lead, action: "APPROVE" })}
                                                            className="h-7 px-2 text-xs text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                                                        >
                                                            Approve
                                                        </Button>
                                                    )}

                                                    {/* Detail Page Link */}
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        asChild
                                                        className="h-7 w-7 p-0 text-stone-400 hover:text-stone-800"
                                                    >
                                                        <Link href={`/admin/leads/${lead.id}?type=${lead.type}`}>
                                                            <ChevronRight className="w-4 h-4" />
                                                        </Link>
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Reply Drawer / Modal */}
            {replyingLead && (
                <ReplyTemplatesModal
                    lead={replyingLead}
                    isOpen={!!replyingLead}
                    onClose={() => setReplyingLead(null)}
                    onReplySent={() => {
                        setLeads((prev) =>
                            prev.map((l) =>
                                l.id === replyingLead.id
                                    ? { ...l, slaStatus: "REPLIED", stage: l.stage === "NEW" ? "CONTACTED" : l.stage }
                                    : l
                            )
                        );
                    }}
                />
            )}

            {/* Attachment Preview Modal */}
            <AttachmentPreviewModal
                attachment={previewAttachment}
                isOpen={!!previewAttachment}
                onClose={() => setPreviewAttachment(null)}
            />

            {/* Trade Action Modal (Approve, Reject [Reason Required], Request Info) */}
            {tradeModal && (
                <TradeActionModal
                    applicationId={tradeModal.lead.id}
                    companyName={tradeModal.lead.companyName || "Trade Applicant"}
                    contactName={tradeModal.lead.contactName}
                    action={tradeModal.action}
                    isOpen={!!tradeModal}
                    onClose={() => setTradeModal(null)}
                    onSuccess={() => {
                        setLeads((prev) =>
                            prev.map((l) =>
                                l.id === tradeModal.lead.id
                                    ? {
                                          ...l,
                                          stage: tradeModal.action === "APPROVE" ? "WON" : tradeModal.action === "REJECT" ? "LOST" : "CONTACTED",
                                      }
                                    : l
                            )
                        );
                    }}
                />
            )}
        </div>
    );
};
