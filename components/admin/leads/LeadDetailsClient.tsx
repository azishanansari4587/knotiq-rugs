"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
    UnifiedLead,
    LeadActivityItem,
    LeadNoteItem,
    LeadAttachment,
    PipelineStage,
} from "@/types/leads";
import { LeadTypeBadge } from "./LeadTypeBadge";
import { PipelineStageBadge } from "./PipelineStageBadge";
import { SlaBadge } from "./SlaBadge";
import { ActivityTimeline } from "./ActivityTimeline";
import { InternalNotesThread } from "./InternalNotesThread";
import { ReplyTemplatesModal } from "./ReplyTemplatesModal";
import { AttachmentPreviewModal } from "./AttachmentPreviewModal";
import { TradeActionModal } from "./TradeActionModal";
import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    ArrowLeft,
    Mail,
    Phone,
    Building2,
    MapPin,
    Calendar,
    Paperclip,
    MessageCircle,
    UserCheck,
    CheckCircle2,
    XCircle,
    HelpCircle,
    ExternalLink,
    DollarSign,
    Sparkles,
    FileText,
} from "lucide-react";
import { assignLeadOwner } from "@/actions/leads";
import { toast } from "sonner";
import { format } from "date-fns";

interface LeadDetailsClientProps {
    initialLead: UnifiedLead;
    initialActivities: LeadActivityItem[];
    initialNotes: LeadNoteItem[];
}

const OWNERS_LIST = [
    "Unassigned",
    "Sarah Concierge",
    "Bhadohi Master Atelier",
    "Aamir Trade Director",
    "Tariq Custom Designer",
];

export const LeadDetailsClient: React.FC<LeadDetailsClientProps> = ({
    initialLead,
    initialActivities,
    initialNotes,
}) => {
    const router = useRouter();
    const [lead, setLead] = useState<UnifiedLead>(initialLead);
    const [activities, setActivities] = useState<LeadActivityItem[]>(initialActivities);
    const [notes, setNotes] = useState<LeadNoteItem[]>(initialNotes);

    // Active modals
    const [isReplyOpen, setIsReplyOpen] = useState(false);
    const [previewAttachment, setPreviewAttachment] = useState<LeadAttachment | null>(null);
    const [tradeModalAction, setTradeModalAction] = useState<"APPROVE" | "REJECT" | "REQUEST_INFO" | null>(null);

    const handleOwnerChange = async (newOwner: string) => {
        try {
            const res = await assignLeadOwner(lead.id, lead.type, newOwner);
            if (res.success) {
                toast.success(res.message);
                setLead((prev) => ({ ...prev, owner: newOwner }));
                setActivities((prev) => [
                    {
                        id: `owner-${Date.now()}`,
                        leadId: lead.id,
                        leadType: lead.type,
                        action: "OWNER_ASSIGN",
                        performedBy: "Admin",
                        note: `Reassigned to ${newOwner}`,
                        createdAt: new Date().toISOString(),
                    },
                    ...prev,
                ]);
            } else {
                toast.error(res.message || "Failed to assign owner.");
            }
        } catch {
            toast.error("Failed to assign owner.");
        }
    };

    const handleStageUpdated = (nextStage: PipelineStage) => {
        setLead((prev) => ({ ...prev, stage: nextStage }));
        setActivities((prev) => [
            {
                id: `stage-${Date.now()}`,
                leadId: lead.id,
                leadType: lead.type,
                action: "STAGE_CHANGE",
                performedBy: "Admin",
                note: `Stage moved to ${nextStage}`,
                createdAt: new Date().toISOString(),
            },
            ...prev,
        ]);
    };

    const handleReplySent = () => {
        setLead((prev) => ({
            ...prev,
            slaStatus: "REPLIED",
            stage: prev.stage === "NEW" ? "CONTACTED" : prev.stage,
        }));
        router.refresh();
    };

    const createdFormatted = format(new Date(lead.createdAt), "dd MMMM yyyy, h:mm a");

    return (
        <div className="space-y-6">
            {/* Top Navigation & Fast Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-stone-200">
                <div className="flex items-center gap-3">
                    <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="h-8 gap-1.5 text-xs text-stone-700 border-stone-200"
                    >
                        <Link href="/admin/leads">
                            <ArrowLeft className="w-3.5 h-3.5" />
                            <span>Back to Leads</span>
                        </Link>
                    </Button>

                    <LeadTypeBadge type={lead.type} />
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    {/* Owner Dropdown */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5 border-stone-200">
                                <UserCheck className="w-3.5 h-3.5 text-stone-500" />
                                <span>Owner: <strong>{lead.owner}</strong></span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 text-xs">
                            {OWNERS_LIST.map((ownerName) => (
                                <DropdownMenuItem
                                    key={ownerName}
                                    onClick={() => handleOwnerChange(ownerName)}
                                    className="text-xs cursor-pointer"
                                >
                                    {ownerName}
                                    {lead.owner === ownerName && <span className="ml-auto">✓</span>}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Stage Selector */}
                    <PipelineStageBadge
                        leadId={lead.id}
                        leadType={lead.type}
                        stage={lead.stage}
                        onStageUpdated={handleStageUpdated}
                    />

                    {/* Quick Reply Trigger */}
                    <Button
                        size="sm"
                        onClick={() => setIsReplyOpen(true)}
                        className="h-8 text-xs gap-1.5 bg-stone-900 hover:bg-stone-800 text-white"
                    >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Reply (Email / WhatsApp)</span>
                    </Button>
                </div>
            </div>

            {/* Lead Summary Hero Card */}
            <div className="p-5 bg-white border border-stone-200 rounded-xl shadow-2xs space-y-4">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1.5">
                        <h1 className="text-xl md:text-2xl font-serif font-bold text-stone-900">
                            {lead.title}
                        </h1>
                        <div className="flex items-center gap-4 text-xs text-stone-500 flex-wrap">
                            <span className="flex items-center gap-1.5 font-medium text-stone-800">
                                {lead.contactName}
                            </span>
                            {lead.companyName && (
                                <span className="flex items-center gap-1">
                                    <Building2 className="w-3.5 h-3.5 text-stone-400" />
                                    {lead.companyName}
                                </span>
                            )}
                            {lead.location && (
                                <span className="flex items-center gap-1">
                                    <MapPin className="w-3.5 h-3.5 text-stone-400" />
                                    {lead.location}
                                </span>
                            )}
                            <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-stone-400" />
                                {createdFormatted}
                            </span>
                        </div>
                    </div>

                    {/* SLA Badge */}
                    <div className="flex items-center gap-2">
                        <SlaBadge
                            status={lead.slaStatus}
                            hoursRemaining={lead.slaHoursRemaining}
                            hoursSinceCreated={lead.hoursSinceCreated}
                            showDetails
                        />
                    </div>
                </div>

                {/* Fast Contact Channels Bar */}
                <div className="flex items-center gap-3 pt-3 border-t border-stone-100 flex-wrap text-xs">
                    {lead.contactEmail && (
                        <a
                            href={`mailto:${lead.contactEmail}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-700 transition-colors"
                        >
                            <Mail className="w-3.5 h-3.5 text-stone-500" />
                            <span>{lead.contactEmail}</span>
                        </a>
                    )}
                    {lead.contactPhone && (
                        <a
                            href={`tel:${lead.contactPhone}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-700 transition-colors"
                        >
                            <Phone className="w-3.5 h-3.5 text-stone-500" />
                            <span>{lead.contactPhone}</span>
                        </a>
                    )}
                    {lead.contactPhone && (
                        <button
                            type="button"
                            onClick={() => setIsReplyOpen(true)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 transition-colors cursor-pointer"
                        >
                            <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                            <span>WhatsApp Client</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Trade Application Fast Decision Controls */}
            {lead.type === "trade_application" && (
                <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-amber-900 uppercase tracking-wider">
                                B2B Trade Decision Required
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-200/60 text-amber-900">
                                {lead.rawDetails.status}
                            </span>
                        </div>
                        <p className="text-xs text-amber-800/80">
                            Review business credentials, website, and tax status. Actions create a permanent audit log entry.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                        <Button
                            size="sm"
                            onClick={() => setTradeModalAction("APPROVE")}
                            className="text-xs gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white"
                        >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve Trade Account</span>
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setTradeModalAction("REQUEST_INFO")}
                            className="text-xs gap-1.5 border-amber-300 text-amber-800 hover:bg-amber-100"
                        >
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span>Request Info</span>
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setTradeModalAction("REJECT")}
                            className="text-xs gap-1.5 border-rose-300 text-rose-700 hover:bg-rose-50"
                        >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject (Reason Required)</span>
                        </Button>
                    </div>
                </div>
            )}

            {/* Main Content Layout: Two Columns (Left: Specific Fields & Attachments, Right: Notes & Activity Timeline) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Type-Specific Details Card (2 Cols wide on Desktop) */}
                <div className="lg:col-span-2 space-y-6">
                    {/* TYPE SPECIFIC DETAILS */}
                    <Card className="border-stone-200 shadow-2xs">
                        <CardHeader className="pb-3 border-b border-stone-100">
                            <CardTitle className="text-base font-serif text-stone-900 flex items-center justify-between">
                                <span>Specific Submission Details</span>
                                <LeadTypeBadge type={lead.type} showIcon={false} />
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4 space-y-4 text-xs">
                            {/* 1. INQUIRY SPECIFICS */}
                            {lead.type === "inquiry" && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <span className="text-stone-500 font-medium block">Inquiry Type</span>
                                            <span className="text-stone-900 font-semibold">{lead.rawDetails.inquiryType || "General Inquiry"}</span>
                                        </div>
                                        <div className="space-y-1">
                                            <span className="text-stone-500 font-medium block">How They Heard About Us</span>
                                            <span className="text-stone-900">{lead.rawDetails.hearAboutUs || "Not specified"}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-1.5 pt-2 border-t border-stone-100">
                                        <span className="text-stone-500 font-medium block">Client Message</span>
                                        <div className="p-3 bg-stone-50 rounded-lg border border-stone-200/80 text-stone-800 whitespace-pre-wrap leading-relaxed">
                                            {lead.rawDetails.message}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* 2. CUSTOM ORDER SPECIFICS */}
                            {lead.type === "custom_order" && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-stone-50 rounded-lg border border-stone-200">
                                        <div>
                                            <span className="text-[10px] text-stone-400 uppercase font-semibold block">Client Type</span>
                                            <span className="font-semibold text-stone-800">{lead.rawDetails.clientType || "Private Client"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-stone-400 uppercase font-semibold block">Dimension Mode</span>
                                            <span className="font-semibold text-stone-800 capitalize">{lead.rawDetails.dimensionType || "Standard"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-stone-400 uppercase font-semibold block">Size / Dimensions</span>
                                            <span className="font-bold text-amber-800 font-mono">
                                                {lead.rawDetails.dimensionType === "custom"
                                                    ? `${lead.rawDetails.customWidth || 0} ft × ${lead.rawDetails.customLength || 0} ft`
                                                    : lead.rawDetails.standardSize || "Standard"}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-stone-400 uppercase font-semibold block">Timeline</span>
                                            <span className="font-semibold text-stone-800 capitalize">{lead.rawDetails.timeline || "Standard"}</span>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <span className="text-stone-500 font-medium block">Color Palette Preferences</span>
                                        <span className="text-stone-900 p-2 bg-stone-50 rounded border border-stone-200/80 block">
                                            {lead.rawDetails.colors || "Neutral tones"}
                                        </span>
                                    </div>

                                    <div className="space-y-1.5">
                                        <span className="text-stone-500 font-medium block">Pattern Vision & Brief</span>
                                        <div className="p-3 bg-stone-50 rounded-lg border border-stone-200/80 text-stone-800 whitespace-pre-wrap leading-relaxed">
                                            {lead.rawDetails.patternVision}
                                        </div>
                                    </div>

                                    {lead.quotedPrice && (
                                        <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 flex items-center justify-between">
                                            <span className="font-medium text-emerald-900">Quoted Price:</span>
                                            <span className="text-base font-serif font-bold text-emerald-800">
                                                ${lead.quotedPrice.toFixed(2)}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* 3. WHOLESALE SPECIFICS */}
                            {lead.type === "wholesale" && (
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <span className="text-stone-500 font-medium block">Requested Cart Items & Quantities</span>
                                        <div className="border border-stone-200 rounded-lg overflow-hidden">
                                            <table className="w-full text-left text-xs">
                                                <thead className="bg-stone-50 text-stone-500 border-b border-stone-200">
                                                    <tr>
                                                        <th className="py-2 px-3">Item</th>
                                                        <th className="py-2 px-3">Size / Color</th>
                                                        <th className="py-2 px-3">Qty</th>
                                                        <th className="py-2 px-3 text-right">Base Price</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-stone-100">
                                                    {Array.isArray(lead.rawDetails.items) && lead.rawDetails.items.map((item: any, idx: number) => (
                                                        <tr key={idx} className="hover:bg-stone-50/50">
                                                            <td className="py-2.5 px-3 font-medium text-stone-900">
                                                                {item.productName}
                                                            </td>
                                                            <td className="py-2.5 px-3 text-stone-600">
                                                                {[item.size, item.color].filter(Boolean).join(" / ") || "Standard"}
                                                            </td>
                                                            <td className="py-2.5 px-3 font-bold text-stone-800 font-mono">
                                                                {item.quantity || 1}
                                                            </td>
                                                            <td className="py-2.5 px-3 text-right font-mono text-stone-800">
                                                                ${item.basePrice || 0}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    {lead.rawDetails.notes && (
                                        <div className="space-y-1.5 pt-2">
                                            <span className="text-stone-500 font-medium block">Buyer Order Notes</span>
                                            <div className="p-3 bg-stone-50 rounded-lg border border-stone-200/80 text-stone-800 whitespace-pre-wrap leading-relaxed">
                                                {lead.rawDetails.notes}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* 4. TRADE APPLICATION SPECIFICS */}
                            {lead.type === "trade_application" && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-stone-50 rounded-lg border border-stone-200">
                                        <div>
                                            <span className="text-[10px] text-stone-400 uppercase font-semibold block">Track</span>
                                            <span className="font-bold text-emerald-800">{lead.rawDetails.track}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-stone-400 uppercase font-semibold block">Business Type</span>
                                            <span className="font-semibold text-stone-800">{lead.rawDetails.businessType}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-stone-400 uppercase font-semibold block">Tax ID / VAT</span>
                                            <span className="font-mono text-stone-800 font-semibold">{lead.rawDetails.taxId || "Not provided"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-stone-400 uppercase font-semibold block">Years in Business</span>
                                            <span className="font-semibold text-stone-800">{lead.rawDetails.yearsInBusiness || "N/A"}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-stone-400 uppercase font-semibold block">Estimated Volume</span>
                                            <span className="font-semibold text-stone-800">{lead.rawDetails.estimatedVolume}</span>
                                        </div>
                                        <div>
                                            <span className="text-[10px] text-stone-400 uppercase font-semibold block">Custom Needs</span>
                                            <span className="font-semibold text-stone-800">{lead.rawDetails.customNeeds ? "Yes (Bespoke)" : "Standard lines"}</span>
                                        </div>
                                    </div>

                                    {lead.rawDetails.website && (
                                        <div className="flex items-center gap-2 p-2.5 bg-stone-50 rounded-md border border-stone-200 text-xs">
                                            <span className="text-stone-500 font-medium">Portfolio / Website:</span>
                                            <a
                                                href={lead.rawDetails.website.startsWith("http") ? lead.rawDetails.website : `https://${lead.rawDetails.website}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-amber-800 hover:underline flex items-center gap-1 font-medium ml-auto"
                                            >
                                                <span>{lead.rawDetails.website}</span>
                                                <ExternalLink className="w-3.5 h-3.5" />
                                            </a>
                                        </div>
                                    )}

                                    {lead.rawDetails.categoriesOfInterest && (
                                        <div className="space-y-1.5">
                                            <span className="text-stone-500 font-medium block">Categories of Interest</span>
                                            <div className="flex flex-wrap gap-1.5">
                                                {Array.isArray(lead.rawDetails.categoriesOfInterest) && lead.rawDetails.categoriesOfInterest.map((cat: string, i: number) => (
                                                    <span key={i} className="px-2 py-0.5 rounded text-[11px] bg-stone-100 text-stone-700 border border-stone-200">
                                                        {cat}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {lead.rawDetails.notes && (
                                        <div className="space-y-1.5 pt-2">
                                            <span className="text-stone-500 font-medium block">Applicant Introductory Notes</span>
                                            <div className="p-3 bg-stone-50 rounded-lg border border-stone-200/80 text-stone-800 whitespace-pre-wrap leading-relaxed">
                                                {lead.rawDetails.notes}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* 5. CATALOGUE REQUEST SPECIFICS */}
                            {lead.type === "catalogue_request" && (
                                <div className="space-y-4">
                                    <div className="flex items-center gap-4 p-4 bg-stone-50 rounded-lg border border-stone-200">
                                        <FileText className="w-8 h-8 text-amber-700 shrink-0" />
                                        <div className="space-y-0.5">
                                            <span className="font-semibold text-stone-900 block text-sm">
                                                {lead.rawDetails.catalogue?.title || "Digital Catalogue"}
                                            </span>
                                            <span className="text-stone-500 text-[11px] block">
                                                Requested by {lead.contactName} ({lead.contactEmail})
                                            </span>
                                        </div>
                                        {lead.rawDetails.catalogue?.pdfUrl && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                asChild
                                                className="ml-auto text-xs gap-1.5 border-stone-300"
                                            >
                                                <a href={lead.rawDetails.catalogue.pdfUrl} target="_blank" rel="noopener noreferrer">
                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                    View PDF
                                                </a>
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Attachments Section */}
                    {lead.attachments.length > 0 && (
                        <Card className="border-stone-200 shadow-2xs">
                            <CardHeader className="pb-3 border-b border-stone-100">
                                <CardTitle className="text-sm font-medium text-stone-900 flex items-center gap-2">
                                    <Paperclip className="w-4 h-4 text-stone-500" />
                                    <span>Attachments & Visual Media ({lead.attachments.length})</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-4">
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    {lead.attachments.map((att) => (
                                        <div
                                            key={att.id}
                                            onClick={() => setPreviewAttachment(att)}
                                            className="group relative border border-stone-200 rounded-lg overflow-hidden bg-stone-50 hover:border-amber-400 cursor-pointer transition-all aspect-square flex flex-col items-center justify-center p-2 text-center"
                                        >
                                            {att.type === "image" ? (
                                                <Image
                                                    src={att.url}
                                                    alt={att.name || "Attachment"}
                                                    fill
                                                    sizes="(max-width: 640px) 50vw, 25vw"
                                                    className="object-cover rounded"
                                                    unoptimized
                                                />
                                            ) : (
                                                <div className="flex flex-col items-center justify-center p-2 text-stone-600">
                                                    <FileText className="w-8 h-8 text-rose-600 mb-1" />
                                                    <span className="text-[11px] font-medium line-clamp-2">{att.name}</span>
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-medium">
                                                Preview
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Right Column: Internal Notes & Activity Timeline */}
                <div className="space-y-6">
                    {/* Internal Notes Card */}
                    <Card className="border-stone-200 shadow-2xs">
                        <CardHeader className="pb-3 border-b border-stone-100">
                            <CardTitle className="text-sm font-medium text-stone-900 flex items-center justify-between">
                                <span>Internal Atelier Notes</span>
                                <span className="text-xs font-normal text-stone-400">Team only</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4">
                            <InternalNotesThread
                                leadId={lead.id}
                                leadType={lead.type}
                                notes={notes}
                                onNoteAdded={() => router.refresh()}
                            />
                        </CardContent>
                    </Card>

                    {/* Activity Timeline Card */}
                    <Card className="border-stone-200 shadow-2xs">
                        <CardHeader className="pb-3 border-b border-stone-100">
                            <CardTitle className="text-sm font-medium text-stone-900">
                                Activity & Audit Timeline
                            </CardTitle>
                            <CardDescription className="text-xs text-stone-400">
                                Chronological audit trail of all lead actions
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="pt-4">
                            <ActivityTimeline activities={activities} />
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Modals */}
            {isReplyOpen && (
                <ReplyTemplatesModal
                    lead={lead}
                    isOpen={isReplyOpen}
                    onClose={() => setIsReplyOpen(false)}
                    onReplySent={handleReplySent}
                />
            )}

            <AttachmentPreviewModal
                attachment={previewAttachment}
                isOpen={!!previewAttachment}
                onClose={() => setPreviewAttachment(null)}
            />

            {tradeModalAction && (
                <TradeActionModal
                    applicationId={lead.id}
                    companyName={lead.companyName || "Trade Applicant"}
                    contactName={lead.contactName}
                    action={tradeModalAction}
                    isOpen={!!tradeModalAction}
                    onClose={() => setTradeModalAction(null)}
                    onSuccess={() => {
                        router.refresh();
                    }}
                />
            )}
        </div>
    );
};
