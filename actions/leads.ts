"use server";

import { db, getTradeDb } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-session";
import { revalidatePath } from "next/cache";
import { sanitizeText, escapeHtml } from "@/lib/sanitize";
import {
    LeadType,
    PipelineStage,
    SlaStatus,
    UnifiedLead,
    LeadActivityItem,
    LeadNoteItem,
    LeadAttachment,
    LeadStats,
} from "@/types/leads";
import {
    approveTradeApplication as baseApproveTrade,
    rejectTradeApplication as baseRejectTrade,
} from "@/actions/trade-admin";
import { sendMail } from "@/lib/mail";

/**
 * Calculates 24-hour first-reply SLA metrics:
 * - Warn at 12 hours
 * - Danger (Breached) at 24 hours
 */
function calculateSla(createdAt: Date, firstRepliedAt?: Date | null): {
    slaStatus: SlaStatus;
    slaHoursRemaining: number;
    hoursSinceCreated: number;
} {
    const now = new Date().getTime();
    const createdTime = new Date(createdAt).getTime();
    const hoursSinceCreated = Math.max(0, Math.round(((now - createdTime) / (1000 * 60 * 60)) * 10) / 10);

    if (firstRepliedAt) {
        return {
            slaStatus: "REPLIED",
            slaHoursRemaining: 0,
            hoursSinceCreated,
        };
    }

    const hoursRemaining = Math.round((24 - hoursSinceCreated) * 10) / 10;

    if (hoursSinceCreated >= 24) {
        return {
            slaStatus: "BREACHED",
            slaHoursRemaining: 0,
            hoursSinceCreated,
        };
    }

    if (hoursSinceCreated >= 12) {
        return {
            slaStatus: "WARNING",
            slaHoursRemaining: hoursRemaining,
            hoursSinceCreated,
        };
    }

    return {
        slaStatus: "HEALTHY",
        slaHoursRemaining: hoursRemaining,
        hoursSinceCreated,
    };
}

/**
 * Maps raw model status to shared pipeline stage.
 */
function mapNativeStatusToStage(type: LeadType, rawStatus: string): PipelineStage {
    const status = (rawStatus || "").toUpperCase();
    switch (type) {
        case "inquiry":
            if (status === "UNREAD") return "NEW";
            if (status === "READ") return "NEW";
            if (status === "REPLIED") return "CONTACTED";
            if (status === "ARCHIVED") return "LOST";
            return "CONTACTED";

        case "custom_order":
            if (status === "PENDING") return "NEW";
            if (status === "IN_REVIEW" || status === "CONTACTED") return "CONTACTED";
            if (status === "QUOTED") return "QUOTED";
            if (status === "APPROVED" || status === "IN_PRODUCTION") return "SAMPLE";
            if (status === "COMPLETED") return "WON";
            if (status === "CANCELLED") return "LOST";
            return "NEW";

        case "wholesale":
            if (status === "PENDING") return "NEW";
            if (status === "IN_REVIEW") return "CONTACTED";
            if (status === "QUOTED") return "QUOTED";
            if (status === "ACCEPTED") return "WON";
            if (status === "REJECTED") return "LOST";
            return "NEW";

        case "trade_application":
            if (status === "PENDING") return "NEW";
            if (status === "APPROVED") return "WON";
            if (status === "REJECTED" || status === "SUSPENDED") return "LOST";
            return "NEW";

        case "catalogue_request":
            if (status === "PENDING") return "NEW";
            if (status === "CONTACTED") return "CONTACTED";
            if (status === "SENT") return "QUOTED";
            if (status === "WON") return "WON";
            return "NEW";

        default:
            return "NEW";
    }
}

/**
 * Query CRM metadata (stage, owner, replies, notes) from TradeAuditLog.
 */
async function getCrmLogsForEntities(entityIds: string[]): Promise<Map<string, any[]>> {
    const logMap = new Map<string, any[]>();
    if (!entityIds.length) return logMap;

    try {
        const prisma = getTradeDb() || db;
        const auditLogs = await (prisma as any).tradeAuditLog.findMany({
            where: {
                entityId: { in: entityIds },
            },
            orderBy: { createdAt: "asc" },
        });

        for (const log of auditLogs) {
            const list = logMap.get(log.entityId) || [];
            list.push(log);
            logMap.set(log.entityId, list);
        }
    } catch (e) {
        console.warn("Could not fetch CRM logs:", e);
    }

    return logMap;
}

/**
 * Extract CRM state (override stage, owner, firstRepliedAt, notesCount) from logs.
 */
function extractCrmState(logs: any[], fallbackStage: PipelineStage) {
    let stage = fallbackStage;
    let owner = "Unassigned";
    let firstRepliedAt: Date | null = null;
    let notesCount = 0;
    let latestNote: string | null = null;

    for (const log of logs) {
        if (log.action === "STAGE_CHANGE" && log.newState?.stage) {
            stage = log.newState.stage as PipelineStage;
        } else if (log.action === "APPROVE") {
            stage = "WON";
        } else if (log.action === "REJECT") {
            stage = "LOST";
        } else if (log.action === "REQUEST_INFO") {
            stage = "CONTACTED";
        }

        if (log.action === "OWNER_ASSIGN" && log.newState?.owner) {
            owner = log.newState.owner;
        }

        if (log.action === "REPLY_SENT" && !firstRepliedAt) {
            firstRepliedAt = new Date(log.createdAt);
        }

        if (log.action === "NOTE_ADDED" && log.note) {
            notesCount++;
            latestNote = log.note;
        }
    }

    return { stage, owner, firstRepliedAt, notesCount, latestNote };
}

/**
 * Fetch all unified leads across the 5 sources with filtering.
 */
export async function getUnifiedLeads(filters?: {
    type?: string;
    stage?: string;
    sla?: string;
    search?: string;
}): Promise<{
    leads: UnifiedLead[];
    stats: LeadStats;
}> {
    await requireAdmin();

    // 1. Fetch from all 5 sources concurrently
    const [
        contactInquiries,
        customInquiries,
        wholesaleInquiries,
        tradeApps,
        catalogueRequests,
    ] = await Promise.all([
        db.contactInquiry.findMany({ orderBy: { createdAt: "desc" } }),
        db.customInquiry.findMany({ orderBy: { createdAt: "desc" } }),
        db.wholesaleInquiry.findMany({
            orderBy: { createdAt: "desc" },
            include: {
                user: {
                    select: {
                        firstName: true,
                        lastName: true,
                        email: true,
                        phone: true,
                    },
                },
            },
        }),
        db.tradeApplication.findMany({ orderBy: { createdAt: "desc" } }),
        db.catalogueRequest.findMany({
            orderBy: { createdAt: "desc" },
            include: {
                catalogue: {
                    select: {
                        title: true,
                        pdfUrl: true,
                        coverImage: true,
                    },
                },
            },
        }),
    ]);

    // Collect all IDs to batch fetch CRM logs
    const allIds = [
        ...contactInquiries.map((c) => c.id),
        ...customInquiries.map((c) => c.id),
        ...wholesaleInquiries.map((w) => w.id),
        ...tradeApps.map((t) => t.id),
        ...catalogueRequests.map((c) => c.id),
    ];

    const crmLogMap = await getCrmLogsForEntities(allIds);

    const unifiedList: UnifiedLead[] = [];

    // Map Contact Inquiries
    for (const c of contactInquiries) {
        const logs = crmLogMap.get(c.id) || [];
        const fallbackStage = mapNativeStatusToStage("inquiry", c.status);
        const { stage, owner, firstRepliedAt, notesCount, latestNote } = extractCrmState(logs, fallbackStage);
        const effectiveFirstReply = firstRepliedAt || (c.status === "REPLIED" ? c.updatedAt : null);
        const sla = calculateSla(c.createdAt, effectiveFirstReply);

        const isWholesaleLead = c.inquiryType === "WHOLESALE_LEAD" || c.inquiryType?.toLowerCase() === "wholesale";
        unifiedList.push({
            id: c.id,
            type: isWholesaleLead ? "wholesale" : "inquiry",
            title: isWholesaleLead ? `Wholesale Lead — ${c.companyName || c.firstName}` : `${c.inquiryType || "General"} Inquiry`,
            contactName: `${c.firstName} ${c.lastName}`.trim(),
            contactEmail: c.email,
            contactPhone: c.phone || null,
            companyName: c.companyName || null,
            location: [c.city, c.state].filter(Boolean).join(", ") || null,
            createdAt: c.createdAt.toISOString(),
            updatedAt: c.updatedAt?.toISOString(),
            stage,
            owner,
            firstRepliedAt: effectiveFirstReply ? new Date(effectiveFirstReply).toISOString() : null,
            ...sla,
            attachments: [],
            notesCount,
            latestNote,
            rawDetails: c,
        });
    }

    // Map Custom Orders / Inquiries
    for (const ci of customInquiries) {
        const logs = crmLogMap.get(ci.id) || [];
        const fallbackStage = mapNativeStatusToStage("custom_order", ci.status);
        const { stage, owner, firstRepliedAt, notesCount, latestNote } = extractCrmState(logs, fallbackStage);
        const sla = calculateSla(ci.createdAt, firstRepliedAt);

        const attachments: LeadAttachment[] = [];
        if (Array.isArray(ci.inspirationImages)) {
            ci.inspirationImages.forEach((img: any, idx: number) => {
                if (typeof img === "string" && img.startsWith("http")) {
                    attachments.push({
                        id: `ci-img-${idx}`,
                        name: `Inspiration Image ${idx + 1}`,
                        url: img,
                        type: "image",
                    });
                }
            });
        }

        const sizeDesc = ci.dimensionType === "custom"
            ? `${ci.customWidth || 0} ft × ${ci.customLength || 0} ft`
            : ci.standardSize || "Custom Size";

        unifiedList.push({
            id: ci.id,
            type: "custom_order",
            title: `Custom Rug: ${sizeDesc}`,
            contactName: ci.name,
            contactEmail: ci.email,
            contactPhone: ci.phone || null,
            companyName: ci.clientType ? `${ci.clientType} Project` : null,
            location: null,
            createdAt: ci.createdAt.toISOString(),
            updatedAt: ci.updatedAt?.toISOString(),
            stage,
            owner,
            firstRepliedAt: firstRepliedAt?.toISOString() || null,
            ...sla,
            quotedPrice: ci.quotedPrice ? Number(ci.quotedPrice) : null,
            attachments,
            notesCount,
            latestNote: latestNote || ci.adminNotes || null,
            rawDetails: ci,
        });
    }

    // Map Wholesale Inquiries
    for (const w of wholesaleInquiries) {
        const logs = crmLogMap.get(w.id) || [];
        const fallbackStage = mapNativeStatusToStage("wholesale", w.status);
        const { stage, owner, firstRepliedAt, notesCount, latestNote } = extractCrmState(logs, fallbackStage);
        const sla = calculateSla(w.createdAt, firstRepliedAt);

        const items = Array.isArray(w.items) ? (w.items as any[]) : [];
        const totalItems = items.reduce((acc, item) => acc + (item.quantity || 1), 0);
        const estValue = items.reduce((acc, item) => acc + (item.basePrice || 0) * (item.quantity || 1), 0);

        const userInfo = (w.userInfo as any) || {};
        const contactName = userInfo.name || `${w.user?.firstName || ""} ${w.user?.lastName || ""}`.trim() || "Wholesale Buyer";
        const contactEmail = userInfo.email || w.user?.email || "";
        const contactPhone = userInfo.phone || w.user?.phone || null;

        const attachments: LeadAttachment[] = [];
        items.forEach((item, idx) => {
            if (item.productImage) {
                attachments.push({
                    id: `ws-item-${idx}`,
                    name: item.productName || `Product Item ${idx + 1}`,
                    url: item.productImage,
                    type: "image",
                });
            }
        });

        unifiedList.push({
            id: w.id,
            type: "wholesale",
            title: `Wholesale Quote (${totalItems} items)`,
            contactName,
            contactEmail,
            contactPhone,
            companyName: w.notes ? "B2B Volume Buyer" : null,
            location: null,
            createdAt: w.createdAt.toISOString(),
            updatedAt: w.updatedAt?.toISOString(),
            stage,
            owner,
            firstRepliedAt: firstRepliedAt?.toISOString() || null,
            ...sla,
            estimatedValue: estValue > 0 ? estValue : null,
            attachments,
            notesCount,
            latestNote: latestNote || w.adminNotes || w.notes || null,
            rawDetails: w,
        });
    }

    // Map Trade Applications
    for (const t of tradeApps) {
        const logs = crmLogMap.get(t.id) || [];
        const fallbackStage = mapNativeStatusToStage("trade_application", t.status);
        const { stage, owner, firstRepliedAt, notesCount, latestNote } = extractCrmState(logs, fallbackStage);
        const effectiveFirstReply = firstRepliedAt || (t.status !== "PENDING" ? t.reviewedAt : null);
        const sla = calculateSla(t.createdAt, effectiveFirstReply);

        const attachments: LeadAttachment[] = [];
        if (t.website) {
            attachments.push({
                id: `web-${t.id}`,
                name: `Website: ${t.website}`,
                url: t.website.startsWith("http") ? t.website : `https://${t.website}`,
                type: "document",
            });
        }

        unifiedList.push({
            id: t.id,
            type: "trade_application",
            title: `Trade (${t.track}): ${t.companyName}`,
            contactName: t.contactName,
            contactEmail: t.contactEmail,
            contactPhone: t.contactPhone,
            companyName: t.companyName,
            location: [t.city, t.country].filter(Boolean).join(", ") || null,
            createdAt: t.createdAt.toISOString(),
            updatedAt: t.updatedAt?.toISOString(),
            stage,
            owner: owner !== "Unassigned" ? owner : (t.reviewedBy || "Unassigned"),
            firstRepliedAt: effectiveFirstReply ? new Date(effectiveFirstReply).toISOString() : null,
            ...sla,
            attachments,
            notesCount,
            latestNote: latestNote || t.adminNotes || t.notes || null,
            rawDetails: t,
        });
    }

    // Map Catalogue Requests
    for (const cr of catalogueRequests) {
        const logs = crmLogMap.get(cr.id) || [];
        const fallbackStage = mapNativeStatusToStage("catalogue_request", cr.status);
        const { stage, owner, firstRepliedAt, notesCount, latestNote } = extractCrmState(logs, fallbackStage);
        const sla = calculateSla(cr.createdAt, firstRepliedAt);

        const attachments: LeadAttachment[] = [];
        if (cr.catalogue?.pdfUrl) {
            attachments.push({
                id: `cat-pdf-${cr.id}`,
                name: `${cr.catalogue.title} PDF`,
                url: cr.catalogue.pdfUrl,
                type: "pdf",
            });
        }

        unifiedList.push({
            id: cr.id,
            type: "catalogue_request",
            title: `Catalogue: ${cr.catalogue?.title || "Digital Catalogue"}`,
            contactName: cr.name,
            contactEmail: cr.email,
            contactPhone: cr.phone,
            companyName: null,
            location: null,
            createdAt: cr.createdAt.toISOString(),
            stage,
            owner,
            firstRepliedAt: firstRepliedAt?.toISOString() || null,
            ...sla,
            attachments,
            notesCount,
            latestNote,
            rawDetails: cr,
        });
    }

    // Sort all leads by creation date descending
    unifiedList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Compute stats across all leads
    const stats: LeadStats = {
        total: unifiedList.length,
        newCount: unifiedList.filter((l) => l.stage === "NEW").length,
        inProgressCount: unifiedList.filter((l) => ["CONTACTED", "QUOTED", "SAMPLE"].includes(l.stage)).length,
        wonCount: unifiedList.filter((l) => l.stage === "WON").length,
        slaBreachedCount: unifiedList.filter((l) => l.slaStatus === "BREACHED").length,
        slaWarningCount: unifiedList.filter((l) => l.slaStatus === "WARNING").length,
        byType: {
            inquiry: unifiedList.filter((l) => l.type === "inquiry").length,
            custom_order: unifiedList.filter((l) => l.type === "custom_order").length,
            wholesale: unifiedList.filter((l) => l.type === "wholesale").length,
            trade_application: unifiedList.filter((l) => l.type === "trade_application").length,
            catalogue_request: unifiedList.filter((l) => l.type === "catalogue_request").length,
        },
    };

    // Apply Filters
    let filtered = unifiedList;

    if (filters?.type && filters.type !== "all") {
        filtered = filtered.filter((l) => l.type === filters.type);
    }

    if (filters?.stage && filters.stage !== "all") {
        filtered = filtered.filter((l) => l.stage === filters.stage);
    }

    if (filters?.sla && filters.sla !== "all") {
        filtered = filtered.filter((l) => l.slaStatus === filters.sla);
    }

    if (filters?.search && filters.search.trim()) {
        const q = filters.search.toLowerCase().trim();
        filtered = filtered.filter((l) =>
            l.contactName.toLowerCase().includes(q) ||
            l.contactEmail.toLowerCase().includes(q) ||
            (l.contactPhone && l.contactPhone.toLowerCase().includes(q)) ||
            (l.companyName && l.companyName.toLowerCase().includes(q)) ||
            l.title.toLowerCase().includes(q)
        );
    }

    return { leads: filtered, stats };
}

/**
 * Fetch detailed view of a single lead including its full activity timeline and notes.
 */
export async function getLeadDetails(id: string, type: LeadType): Promise<{
    lead: UnifiedLead;
    activities: LeadActivityItem[];
    notes: LeadNoteItem[];
} | null> {
    await requireAdmin();

    const prisma = getTradeDb() || db;

    // Fetch entity
    let rawEntity: any = null;
    let fallbackStage: PipelineStage = "NEW";

    switch (type) {
        case "inquiry":
            rawEntity = await db.contactInquiry.findUnique({ where: { id } });
            if (rawEntity) fallbackStage = mapNativeStatusToStage("inquiry", rawEntity.status);
            break;

        case "custom_order":
            rawEntity = await db.customInquiry.findUnique({ where: { id } });
            if (rawEntity) fallbackStage = mapNativeStatusToStage("custom_order", rawEntity.status);
            break;

        case "wholesale":
            rawEntity = await db.wholesaleInquiry.findUnique({
                where: { id },
                include: { user: true },
            });
            if (!rawEntity) {
                rawEntity = await db.contactInquiry.findUnique({ where: { id } });
            }
            if (rawEntity) fallbackStage = mapNativeStatusToStage("wholesale", rawEntity.status);
            break;

        case "trade_application":
            rawEntity = await (prisma as any).tradeApplication.findUnique({
                where: { id },
                include: { user: true },
            });
            if (rawEntity) fallbackStage = mapNativeStatusToStage("trade_application", rawEntity.status);
            break;

        case "catalogue_request":
            rawEntity = await db.catalogueRequest.findUnique({
                where: { id },
                include: { catalogue: true },
            });
            if (rawEntity) fallbackStage = mapNativeStatusToStage("catalogue_request", rawEntity.status);
            break;
    }

    if (!rawEntity) return null;

    // Fetch audit logs for timeline & notes
    const auditLogs = await (prisma as any).tradeAuditLog.findMany({
        where: { entityId: id },
        orderBy: { createdAt: "desc" },
    }).catch(() => []);

    const { stage, owner, firstRepliedAt, notesCount, latestNote } = extractCrmState(auditLogs, fallbackStage);

    // Initial lead creation activity
    const activities: LeadActivityItem[] = [
        {
            id: `init-${id}`,
            leadId: id,
            leadType: type,
            action: "CREATED",
            performedBy: "Customer / Inbound Portal",
            note: "Inbound lead submitted successfully via web portal",
            createdAt: rawEntity.createdAt.toISOString(),
        },
    ];

    const notes: LeadNoteItem[] = [];

    // Also include any initial adminNotes / notes on the entity
    if (rawEntity.adminNotes || rawEntity.notes) {
        notes.push({
            id: `entity-note-${id}`,
            author: "System / Admin",
            content: rawEntity.adminNotes || rawEntity.notes,
            createdAt: rawEntity.createdAt.toISOString(),
        });
    }

    for (const log of auditLogs) {
        activities.push({
            id: log.id,
            leadId: id,
            leadType: type,
            action: log.action,
            performedBy: log.performedBy || "Admin",
            note: log.note,
            metadata: log.newState || log.previousState || null,
            createdAt: log.createdAt.toISOString(),
        });

        if (log.action === "NOTE_ADDED" && log.note) {
            notes.push({
                id: log.id,
                author: log.performedBy || "Admin",
                content: log.note,
                createdAt: log.createdAt.toISOString(),
            });
        }
    }

    // Sort activities descending
    activities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    notes.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // SLA
    const effectiveFirstReply = firstRepliedAt || (rawEntity.status === "REPLIED" ? rawEntity.updatedAt : null);
    const sla = calculateSla(rawEntity.createdAt, effectiveFirstReply);

    // Attachments
    const attachments: LeadAttachment[] = [];
    if (type === "custom_order" && Array.isArray(rawEntity.inspirationImages)) {
        rawEntity.inspirationImages.forEach((img: any, idx: number) => {
            if (typeof img === "string" && img.startsWith("http")) {
                attachments.push({
                    id: `img-${idx}`,
                    name: `Inspiration Image ${idx + 1}`,
                    url: img,
                    type: "image",
                });
            }
        });
    } else if (type === "wholesale" && Array.isArray(rawEntity.items)) {
        rawEntity.items.forEach((item: any, idx: number) => {
            if (item.productImage) {
                attachments.push({
                    id: `ws-img-${idx}`,
                    name: item.productName || `Product Item ${idx + 1}`,
                    url: item.productImage,
                    type: "image",
                });
            }
        });
    } else if (type === "catalogue_request" && rawEntity.catalogue?.pdfUrl) {
        attachments.push({
            id: `cat-pdf`,
            name: `${rawEntity.catalogue.title} PDF`,
            url: rawEntity.catalogue.pdfUrl,
            type: "pdf",
        });
    } else if (type === "trade_application" && rawEntity.website) {
        attachments.push({
            id: `trade-site`,
            name: `Website: ${rawEntity.website}`,
            url: rawEntity.website.startsWith("http") ? rawEntity.website : `https://${rawEntity.website}`,
            type: "document",
        });
    }

    // Compose Unified Lead
    const contactName = rawEntity.contactName ||
        (rawEntity.firstName ? `${rawEntity.firstName} ${rawEntity.lastName || ""}`.trim() : rawEntity.name) ||
        rawEntity.userInfo?.name || "Lead Contact";

    const contactEmail = rawEntity.contactEmail || rawEntity.email || rawEntity.userInfo?.email || "";
    const contactPhone = rawEntity.contactPhone || rawEntity.phone || rawEntity.userInfo?.phone || null;
    const companyName = rawEntity.companyName || null;
    const location = [rawEntity.city, rawEntity.state || rawEntity.country].filter(Boolean).join(", ") || null;

    const lead: UnifiedLead = {
        id,
        type,
        title: rawEntity.inquiryType || rawEntity.companyName || rawEntity.dimensionType || "Lead",
        contactName,
        contactEmail,
        contactPhone,
        companyName,
        location,
        createdAt: rawEntity.createdAt.toISOString(),
        updatedAt: rawEntity.updatedAt?.toISOString(),
        stage,
        owner,
        firstRepliedAt: effectiveFirstReply ? new Date(effectiveFirstReply).toISOString() : null,
        ...sla,
        attachments,
        notesCount: notes.length,
        latestNote: notes[0]?.content || latestNote || null,
        rawDetails: rawEntity,
    };

    return { lead, activities, notes };
}

/**
 * Update the shared pipeline stage of a lead.
 */
export async function updateLeadStage(
    id: string,
    type: LeadType,
    newStage: PipelineStage,
    note?: string
) {
    const admin = await requireAdmin();
    const prisma = getTradeDb() || db;

    // Log the change in TradeAuditLog
    await (prisma as any).tradeAuditLog.create({
        data: {
            entityType: `LEAD_${type.toUpperCase()}`,
            entityId: id,
            action: "STAGE_CHANGE",
            performedBy: admin.userId || "Admin",
            note: note ? sanitizeText(note, 1000) : `Stage moved to ${newStage}`,
            newState: { stage: newStage },
        },
    });

    // Update underlying table status if applicable
    if (type === "inquiry" && newStage === "LOST") {
        await db.contactInquiry.update({
            where: { id },
            data: { status: "READ" },
        }).catch(() => {});
    } else if (type === "inquiry" && newStage === "CONTACTED") {
        await db.contactInquiry.update({
            where: { id },
            data: { status: "REPLIED" },
        }).catch(() => {});
    } else if (type === "custom_order") {
        let status = "PENDING";
        if (newStage === "CONTACTED") status = "IN_REVIEW";
        if (newStage === "QUOTED") status = "QUOTED";
        if (newStage === "SAMPLE") status = "IN_PRODUCTION";
        if (newStage === "WON") status = "COMPLETED";
        if (newStage === "LOST") status = "CANCELLED";

        await db.customInquiry.update({
            where: { id },
            data: { status: status as any },
        }).catch(() => {});
    }

    revalidatePath("/admin/leads");
    revalidatePath(`/admin/leads/${id}`);

    return { success: true, message: `Pipeline stage moved to ${newStage}` };
}

/**
 * Reassign the owner of a lead.
 */
export async function assignLeadOwner(
    id: string,
    type: LeadType,
    newOwner: string
) {
    const admin = await requireAdmin();
    const prisma = getTradeDb() || db;
    const cleanOwner = sanitizeText(newOwner, 100);

    await (prisma as any).tradeAuditLog.create({
        data: {
            entityType: `LEAD_${type.toUpperCase()}`,
            entityId: id,
            action: "OWNER_ASSIGN",
            performedBy: admin.userId || "Admin",
            note: `Assigned lead owner to ${cleanOwner}`,
            newState: { owner: cleanOwner },
        },
    });

    revalidatePath("/admin/leads");
    revalidatePath(`/admin/leads/${id}`);

    return { success: true, message: `Lead assigned to ${cleanOwner}` };
}

/**
 * Add an internal note to a lead.
 */
export async function addLeadNote(
    id: string,
    type: LeadType,
    content: string
) {
    const admin = await requireAdmin();
    const cleanContent = sanitizeText(content, 4000);

    if (!cleanContent) {
        return { success: false, message: "Note content cannot be empty." };
    }

    const prisma = getTradeDb() || db;
    await (prisma as any).tradeAuditLog.create({
        data: {
            entityType: `LEAD_${type.toUpperCase()}`,
            entityId: id,
            action: "NOTE_ADDED",
            performedBy: admin.userId || "Admin",
            note: cleanContent,
        },
    });

    revalidatePath("/admin/leads");
    revalidatePath(`/admin/leads/${id}`);

    return { success: true, message: "Internal note added." };
}

/**
 * Log a customer communication reply (Email / WhatsApp).
 * Marks the 24-hr SLA as replied and advances stage to CONTACTED.
 */
export async function logLeadReply(
    id: string,
    type: LeadType,
    reply: {
        channel: "email" | "whatsapp";
        recipient: string;
        subject?: string;
        body: string;
        templateName?: string;
    }
) {
    const admin = await requireAdmin();
    const prisma = getTradeDb() || db;

    const cleanBody = sanitizeText(reply.body, 4000);
    const cleanSubject = reply.subject ? sanitizeText(reply.subject, 200) : "Response from Knotiq Rugs";

    // 1. Audit log the reply
    await (prisma as any).tradeAuditLog.create({
        data: {
            entityType: `LEAD_${type.toUpperCase()}`,
            entityId: id,
            action: "REPLY_SENT",
            performedBy: admin.userId || "Admin",
            note: `[${reply.channel.toUpperCase()}] ${cleanSubject}\n\n${cleanBody}`,
            newState: {
                channel: reply.channel,
                recipient: reply.recipient,
                templateName: reply.templateName || "Custom Message",
                subject: cleanSubject,
                repliedAt: new Date().toISOString(),
            },
        },
    });

    // 2. Advance to CONTACTED if currently NEW
    await (prisma as any).tradeAuditLog.create({
        data: {
            entityType: `LEAD_${type.toUpperCase()}`,
            entityId: id,
            action: "STAGE_CHANGE",
            performedBy: admin.userId || "Admin",
            note: `Auto-advanced to CONTACTED following ${reply.channel} reply`,
            newState: { stage: "CONTACTED" },
        },
    });

    // 3. If email channel and recipient exists, send actual email
    if (reply.channel === "email" && reply.recipient && reply.recipient.includes("@")) {
        try {
            await sendMail({
                to: reply.recipient,
                subject: cleanSubject,
                html: `
                    <div style="font-family: Georgia, serif; line-height: 1.6; color: #292524; max-width: 600px; margin: 0 auto; padding: 24px;">
                        <div style="border-bottom: 2px solid #D97706; padding-bottom: 12px; margin-bottom: 20px;">
                            <h2 style="margin: 0; color: #1C1917; font-size: 22px;">Knotiq Rugs Atelier</h2>
                            <p style="margin: 4px 0 0; font-size: 13px; color: #78716C; text-transform: uppercase; letter-spacing: 1px;">Customer Concierge</p>
                        </div>
                        <div style="font-size: 15px; white-space: pre-wrap;">${escapeHtml(cleanBody)}</div>
                        <div style="margin-top: 32px; border-top: 1px solid #E7E5E4; padding-top: 16px; font-size: 12px; color: #A8A29E;">
                            <p>Knotiq Rugs | Handcrafted Luxury Carpets & Tailored Textiles</p>
                            <p>support@knotiqrugs.com | +91 972-585-5703</p>
                        </div>
                    </div>
                `,
            });
        } catch (mailErr) {
            console.warn("Could not dispatch customer email via SMTP:", mailErr);
        }
    }

    revalidatePath("/admin/leads");
    revalidatePath(`/admin/leads/${id}`);

    return {
        success: true,
        message: `${reply.channel === "whatsapp" ? "WhatsApp message logged" : "Email sent"} and SLA reply recorded!`,
    };
}

/**
 * Perform Trade Application Actions: Approve, Reject (reason strictly required), or Request Info.
 */
export async function executeTradeAction(
    applicationId: string,
    action: "APPROVE" | "REJECT" | "REQUEST_INFO",
    data: {
        reason?: string;
        infoQuestions?: string;
        discountPercent?: number;
        priceMultiplier?: number;
        notes?: string;
    }
) {
    const admin = await requireAdmin();

    if (action === "APPROVE") {
        const res = await baseApproveTrade(applicationId, {
            discountPercent: data.discountPercent ?? 20,
            priceMultiplier: data.priceMultiplier,
            notes: data.notes,
        });
        revalidatePath("/admin/leads");
        revalidatePath(`/admin/leads/${applicationId}`);
        return res;
    }

    if (action === "REJECT") {
        if (!data.reason || !data.reason.trim()) {
            return {
                success: false,
                message: "A rejection reason is strictly required before rejecting a trade application.",
            };
        }
        const res = await baseRejectTrade(applicationId, data.reason.trim());
        revalidatePath("/admin/leads");
        revalidatePath(`/admin/leads/${applicationId}`);
        return res;
    }

    if (action === "REQUEST_INFO") {
        if (!data.infoQuestions || !data.infoQuestions.trim()) {
            return {
                success: false,
                message: "Please state the questions or required documents for the applicant.",
            };
        }

        const prisma = getTradeDb() || db;
        const app = await (prisma as any).tradeApplication.findUnique({
            where: { id: applicationId },
        });

        if (!app) {
            return { success: false, message: "Trade application not found." };
        }

        const cleanQuestions = sanitizeText(data.infoQuestions, 2000);

        // Audit log
        await (prisma as any).tradeAuditLog.create({
            data: {
                entityType: "APPLICATION",
                entityId: applicationId,
                action: "REQUEST_INFO",
                performedBy: admin.userId || "Admin",
                note: `Additional information requested: ${cleanQuestions}`,
                newState: {
                    stage: "CONTACTED",
                    infoRequested: cleanQuestions,
                },
            },
        });

        // Email applicant
        try {
            await sendMail({
                to: app.contactEmail,
                subject: `Information Requested: Your Knotiq Rugs Trade Application (${app.companyName})`,
                html: `
                    <div style="font-family: Georgia, serif; line-height: 1.6; color: #292524; max-width: 600px; margin: 0 auto; padding: 24px;">
                        <h2 style="color: #1C1917;">Knotiq Rugs Trade Program</h2>
                        <p>Dear ${escapeHtml(app.contactName)},</p>
                        <p>Thank you for submitting your trade application for <strong>${escapeHtml(app.companyName)}</strong>. To finalize your trade approval and tier configuration, our trade team requests the following details:</p>
                        <blockquote style="background: #F5F5F4; border-left: 4px solid #D97706; padding: 12px 16px; margin: 16px 0;">
                            ${escapeHtml(cleanQuestions)}
                        </blockquote>
                        <p>You can reply directly to this email with the requested information or documentation.</p>
                        <p style="margin-top: 24px;">Warm regards,<br/>Knotiq Rugs Atelier Trade Concierge</p>
                    </div>
                `,
            });
        } catch (e) {
            console.warn("Could not send trade info request email:", e);
        }

        revalidatePath("/admin/leads");
        revalidatePath(`/admin/leads/${applicationId}`);

        return {
            success: true,
            message: "Information request logged and sent to trade applicant.",
        };
    }

    return { success: false, message: "Invalid action." };
}
