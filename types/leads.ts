export type LeadType =
    | "inquiry"
    | "custom_order"
    | "wholesale"
    | "trade_application"
    | "catalogue_request";

export type PipelineStage =
    | "NEW"
    | "CONTACTED"
    | "QUOTED"
    | "SAMPLE"
    | "WON"
    | "LOST";

export type SlaStatus = "HEALTHY" | "WARNING" | "BREACHED" | "REPLIED";

export interface LeadAttachment {
    id: string;
    name: string;
    url: string;
    type: "image" | "pdf" | "document";
    size?: string;
}

export interface LeadActivityItem {
    id: string;
    leadId: string;
    leadType: LeadType;
    action: string; // STAGE_CHANGE | NOTE_ADDED | REPLY_SENT | APPROVE | REJECT | REQUEST_INFO | CREATED
    performedBy: string;
    note?: string | null;
    metadata?: Record<string, any> | null;
    createdAt: string;
}

export interface LeadNoteItem {
    id: string;
    author: string;
    content: string;
    createdAt: string;
}

export interface UnifiedLead {
    id: string;
    type: LeadType;
    title: string;
    contactName: string;
    contactEmail: string;
    contactPhone?: string | null;
    companyName?: string | null;
    location?: string | null;
    createdAt: string;
    updatedAt?: string;

    // CRM fields
    stage: PipelineStage;
    owner: string;
    firstRepliedAt?: string | null;

    // SLA tracking
    slaStatus: SlaStatus;
    slaHoursRemaining: number;
    hoursSinceCreated: number;

    // Pricing & Value
    estimatedValue?: number | null;
    quotedPrice?: number | null;

    // Attachments & Notes summary
    attachments: LeadAttachment[];
    notesCount: number;
    latestNote?: string | null;

    // Raw entity details for deep inspection
    rawDetails: Record<string, any>;
}

export interface LeadStats {
    total: number;
    newCount: number;
    inProgressCount: number;
    wonCount: number;
    slaBreachedCount: number;
    slaWarningCount: number;
    byType: Record<LeadType, number>;
}
