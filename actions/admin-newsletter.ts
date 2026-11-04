"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { getNewsletterProvider } from "@/lib/newsletter/provider";
import {
  generateNewsletterToken,
  hashForPrivacy,
} from "@/lib/newsletter/tokens";
import {
  SITE_URL,
  SENDER_NAME,
  SENDER_EMAIL,
  CONSENT_TEXT_VERSION,
  DEFAULT_INTERESTS,
} from "@/lib/newsletter/constants";
import { renderConfirmationEmail } from "@/lib/newsletter/email-templates";

// ============================================================================
// 1. SUBSCRIBERS MANAGEMENT
// ============================================================================

export async function getAdminSubscribers(options?: {
  status?: string;
  locale?: string;
  type?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await requireAdmin();

  const page = Math.max(1, options?.page || 1);
  const limit = Math.min(100, Math.max(10, options?.limit || 50));
  const skip = (page - 1) * limit;

  const whereClause: any = {};

  if (options?.status && options.status !== "ALL") {
    whereClause.status = options.status;
  }
  if (options?.locale && options.locale !== "ALL") {
    whereClause.locale = options.locale;
  }
  if (options?.type && options.type !== "ALL") {
    whereClause.type = options.type;
  }
  if (options?.search) {
    const q = options.search.trim().toLowerCase();
    whereClause.OR = [
      { email: { contains: q } },
      { name: { contains: q } },
    ];
  }

  const [totalCount, subscribers] = await Promise.all([
    db.subscriber.count({ where: whereClause }),
    db.subscriber.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        consentLogs: {
          orderBy: { createdAt: "desc" },
          take: 3,
        },
      },
    }),
  ]);

  return {
    subscribers,
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
    currentPage: page,
  };
}

export async function createManualSubscriberAdmin(input: {
  email: string;
  name?: string;
  locale?: string;
  country?: string;
  type?: "RETAIL" | "TRADE" | "DESIGNER";
  status?: "SUBSCRIBED" | "PENDING_CONFIRMATION";
  tags?: string[];
  consentProof?: string;
}) {
  const session = await requireAdmin();
  const emailNorm = input.email.toLowerCase().trim();

  if (!emailNorm.includes("@")) {
    return { success: false, message: "Valid email address required." };
  }

  const existing = await db.subscriber.findFirst({
    where: {
      OR: [{ email: emailNorm }, { emailNormalized: emailNorm }],
    },
  });

  if (existing) {
    return {
      success: false,
      message: `A subscriber with email ${emailNorm} already exists.`,
    };
  }

  const status = input.status || "SUBSCRIBED";
  const isActive = status === "SUBSCRIBED";

  const subscriber = await db.subscriber.create({
    data: {
      email: emailNorm,
      emailNormalized: emailNorm,
      name: input.name ? input.name.trim() : null,
      locale: input.locale || "en",
      country: input.country || null,
      type: input.type || "RETAIL",
      status,
      isActive,
      interests: DEFAULT_INTERESTS,
      frequency: "MONTHLY",
      source: "ADMIN_MANUAL",
      tags: input.tags || ["manual_entry"],
      consentTextVersion: CONSENT_TEXT_VERSION,
      consentAt: new Date(),
      confirmedAt: status === "SUBSCRIBED" ? new Date() : null,
    },
  });

  await db.newsletterConsentLog.create({
    data: {
      subscriberId: subscriber.id,
      action: status === "SUBSCRIBED" ? "MANUAL_ADMIN_IMPORT" : "SUBSCRIBE_REQUEST",
      source: "ADMIN_CONSOLE",
      textVersion: CONSENT_TEXT_VERSION,
      userAgent: `Added by admin ${session.userId}`,
    },
  });

  revalidatePath("/admin/newsletter/subscribers");
  revalidatePath("/admin/subscribers");

  return { success: true, message: "Subscriber added successfully.", subscriber };
}

export async function updateSubscriberAdmin(
  id: string,
  data: {
    name?: string | null;
    status?: any;
    type?: any;
    locale?: string;
    country?: string | null;
    tags?: string[];
    engagementScore?: number;
  }
) {
  await requireAdmin();

  const updatePayload: any = {};
  if (data.name !== undefined) updatePayload.name = data.name;
  if (data.status) {
    updatePayload.status = data.status;
    updatePayload.isActive = data.status === "SUBSCRIBED";
    if (data.status === "UNSUBSCRIBED") {
      updatePayload.unsubscribedAt = new Date();
    }
  }
  if (data.type) updatePayload.type = data.type;
  if (data.locale) updatePayload.locale = data.locale;
  if (data.country !== undefined) updatePayload.country = data.country;
  if (data.tags) updatePayload.tags = data.tags;
  if (typeof data.engagementScore === "number") {
    updatePayload.engagementScore = data.engagementScore;
  }

  const updated = await db.subscriber.update({
    where: { id },
    data: updatePayload,
  });

  revalidatePath("/admin/newsletter/subscribers");
  revalidatePath("/admin/subscribers");

  return { success: true, message: "Subscriber updated successfully.", subscriber: updated };
}

export async function deleteSubscriberAdmin(id: string) {
  await requireAdmin();

  await db.subscriber.delete({
    where: { id },
  });

  revalidatePath("/admin/newsletter/subscribers");
  revalidatePath("/admin/subscribers");

  return { success: true, message: "Subscriber removed permanently." };
}

export async function deleteSubscribersBulkAdmin(ids: string[]) {
  await requireAdmin();

  if (!ids || ids.length === 0) {
    return { success: false, message: "No subscribers selected." };
  }

  const res = await db.subscriber.deleteMany({
    where: { id: { in: ids } },
  });

  revalidatePath("/admin/newsletter/subscribers");
  revalidatePath("/admin/subscribers");

  return { success: true, message: `Removed ${res.count} subscribers.` };
}

export async function importSubscribersCsvAdmin(
  rows: Array<{
    email: string;
    name?: string;
    locale?: string;
    country?: string;
    type?: "RETAIL" | "TRADE" | "DESIGNER";
    tags?: string;
  }>,
  consentProof: string
) {
  const session = await requireAdmin();

  if (!rows || rows.length === 0) {
    return { success: false, message: "Empty CSV file." };
  }

  if (!consentProof || consentProof.trim().length < 5) {
    return {
      success: false,
      message: "GDPR/Compliance audit note required (e.g., 'Consented via 2025 Lookbook Exhibition registration form').",
    };
  }

  let imported = 0;
  let skipped = 0;

  for (const row of rows) {
    const emailNorm = (row.email || "").toLowerCase().trim();
    if (!emailNorm || !emailNorm.includes("@")) {
      skipped++;
      continue;
    }

    const exists = await db.subscriber.findFirst({
      where: {
        OR: [{ email: emailNorm }, { emailNormalized: emailNorm }],
      },
    });

    if (exists) {
      skipped++;
      continue;
    }

    const tags = row.tags
      ? row.tags.split(",").map((t) => t.trim()).filter(Boolean)
      : ["csv_import"];

    const sub = await db.subscriber.create({
      data: {
        email: emailNorm,
        emailNormalized: emailNorm,
        name: row.name ? row.name.trim() : null,
        locale: row.locale === "ar" ? "ar" : "en",
        country: row.country || null,
        type: row.type || "RETAIL",
        status: "SUBSCRIBED",
        isActive: true,
        source: "CSV_IMPORT",
        tags,
        consentTextVersion: CONSENT_TEXT_VERSION,
        consentAt: new Date(),
        confirmedAt: new Date(),
      },
    });

    await db.newsletterConsentLog.create({
      data: {
        subscriberId: sub.id,
        action: "MANUAL_ADMIN_IMPORT",
        source: "CSV_IMPORT",
        textVersion: CONSENT_TEXT_VERSION,
        userAgent: `CSV import by admin ${session.userId}. Reason: ${consentProof}`,
      },
    });

    imported++;
  }

  revalidatePath("/admin/newsletter/subscribers");
  revalidatePath("/admin/subscribers");

  return {
    success: true,
    message: `Successfully imported ${imported} subscribers (${skipped} skipped as duplicates or invalid).`,
    imported,
    skipped,
  };
}

export async function resendConfirmationEmailAdmin(subscriberId: string) {
  await requireAdmin();

  const subscriber = await db.subscriber.findUnique({
    where: { id: subscriberId },
  });

  if (!subscriber) {
    return { success: false, message: "Subscriber not found." };
  }

  const emailNorm = subscriber.emailNormalized || subscriber.email;
  const token = generateNewsletterToken(emailNorm, "CONFIRM", subscriber.id, 7);
  const tokenExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await db.subscriber.update({
    where: { id: subscriber.id },
    data: {
      confirmationToken: token,
      confirmationTokenExpires: tokenExpiresAt,
    },
  });

  const confirmUrl = `${SITE_URL}/${subscriber.locale}/newsletter/confirm?token=${token}`;
  const unsubToken = generateNewsletterToken(emailNorm, "UNSUB", subscriber.id, 90);
  const prefsToken = generateNewsletterToken(emailNorm, "PREFS", subscriber.id, 30);
  const unsubscribeUrl = `${SITE_URL}/${subscriber.locale}/unsubscribe?token=${unsubToken}`;
  const preferencesUrl = `${SITE_URL}/${subscriber.locale}/newsletter/preferences?token=${prefsToken}`;

  const { html, text } = renderConfirmationEmail({
    recipientEmail: emailNorm,
    confirmUrl,
    unsubscribeUrl,
    preferencesUrl,
    locale: subscriber.locale,
  });

  const sendRes = await getNewsletterProvider().sendEmail({
    to: emailNorm,
    subject: subscriber.locale === "ar"
      ? "يرجى تأكيد اشتراكك في كوتيك رغز"
      : "Please confirm your Knotiq Rugs subscription",
    html,
    text,
    fromName: SENDER_NAME,
    fromEmail: SENDER_EMAIL,
  });

  if (!sendRes.success) {
    return { success: false, message: sendRes.error || "Failed to dispatch email." };
  }

  return { success: true, message: `Confirmation email dispatched to ${emailNorm}.` };
}

// ============================================================================
// 2. CAMPAIGNS MANAGEMENT
// ============================================================================

export async function getAdminCampaigns() {
  await requireAdmin();

  return await db.newsletterCampaign.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      template: true,
      _count: {
        select: { sends: true },
      },
    },
  });
}

export async function getAdminCampaign(id: string) {
  await requireAdmin();

  const campaign = await db.newsletterCampaign.findUnique({
    where: { id },
    include: {
      template: true,
      sends: {
        take: 50,
        orderBy: { createdAt: "desc" },
        include: { subscriber: true },
      },
    },
  });

  if (!campaign) return null;

  // Aggregate quick stats
  const totalSends = await db.newsletterSend.count({ where: { campaignId: id } });
  const delivered = await db.newsletterSend.count({
    where: { campaignId: id, status: "DELIVERED" },
  });
  const opened = await db.newsletterSend.count({
    where: { campaignId: id, openCount: { gt: 0 } },
  });
  const clicked = await db.newsletterSend.count({
    where: { campaignId: id, clickCount: { gt: 0 } },
  });
  const bounced = await db.newsletterSend.count({
    where: { campaignId: id, status: "BOUNCED" },
  });

  return {
    ...campaign,
    metrics: {
      totalSends,
      delivered,
      opened,
      clicked,
      bounced,
      openRate: totalSends > 0 ? Math.round((opened / totalSends) * 100) : 0,
      clickRate: totalSends > 0 ? Math.round((clicked / totalSends) * 100) : 0,
    },
  };
}

export async function saveCampaignDraftAdmin(input: {
  id?: string;
  name: string;
  subject: string;
  preheader?: string;
  senderName?: string;
  senderEmail?: string;
  replyTo?: string;
  templateId?: string;
  contentHtml: string;
  contentText?: string;
  contentJson?: any;
  segmentFilter?: any;
  localeVariants?: any;
}) {
  const session = await requireAdmin();

  if (!input.name || !input.subject || !input.contentHtml) {
    return { success: false, message: "Campaign name, subject line, and HTML content are required." };
  }

  const dataPayload: any = {
    name: input.name.trim(),
    subject: input.subject.trim(),
    preheader: input.preheader ? input.preheader.trim() : null,
    fromName: input.senderName || SENDER_NAME,
    fromEmail: input.senderEmail || SENDER_EMAIL,
    replyTo: input.replyTo || null,
    templateId: input.templateId || null,
    contentHtml: input.contentHtml,
    contentText: input.contentText || null,
    contentJson: input.contentJson || null,
    segmentFilter: input.segmentFilter || null,
    localeVariants: input.localeVariants || null,
    createdBy: session.userId,
  };

  let campaign;
  if (input.id) {
    campaign = await db.newsletterCampaign.update({
      where: { id: input.id },
      data: dataPayload,
    });
  } else {
    campaign = await db.newsletterCampaign.create({
      data: {
        ...dataPayload,
        status: "DRAFT",
      },
    });
  }

  revalidatePath("/admin/newsletter/campaigns");
  return { success: true, message: "Campaign draft saved.", campaign };
}

export async function scheduleCampaignAdmin(campaignId: string, scheduledAt: Date | string) {
  await requireAdmin();

  const date = new Date(scheduledAt);
  if (isNaN(date.getTime())) {
    return { success: false, message: "Invalid schedule date and time." };
  }

  const campaign = await db.newsletterCampaign.update({
    where: { id: campaignId },
    data: {
      status: "SCHEDULED",
      scheduledAt: date,
    },
  });

  revalidatePath("/admin/newsletter/campaigns");
  return { success: true, message: `Campaign scheduled for ${date.toLocaleString()}.`, campaign };
}

export async function sendTestCampaignEmailAdmin(campaignId: string, testRecipientEmail: string) {
  await requireAdmin();

  const recipient = testRecipientEmail.toLowerCase().trim();
  if (!recipient.includes("@")) {
    return { success: false, message: "Valid test recipient email required." };
  }

  const campaign = await db.newsletterCampaign.findUnique({
    where: { id: campaignId },
  });

  if (!campaign) {
    return { success: false, message: "Campaign not found." };
  }

  const sampleUnsubUrl = `${SITE_URL}/unsubscribe`;
  const samplePrefsUrl = `${SITE_URL}/newsletter/preferences`;

  let htmlBody = campaign.contentHtml
    .replace(/\{\{\s*UNSUBSCRIBE_URL\s*\}\}/g, sampleUnsubUrl)
    .replace(/\{\{\s*PREFERENCES_URL\s*\}\}/g, samplePrefsUrl)
    .replace(/\{\{\s*SUBSCRIBER_NAME\s*\}\}/g, "Test Collector")
    .replace(/\{\{\s*EMAIL\s*\}\}/g, recipient);

  const testSubject = `[TEST DISPATCH] ${campaign.subject}`;

  const sendRes = await getNewsletterProvider().sendEmail({
    to: recipient,
    subject: testSubject,
    html: htmlBody,
    fromName: campaign.fromName || SENDER_NAME,
    fromEmail: campaign.fromEmail || SENDER_EMAIL,
    replyTo: campaign.replyTo || undefined,
  });

  if (!sendRes.success) {
    return { success: false, message: sendRes.error || "Failed to send test email." };
  }

  return { success: true, message: `Test dispatch delivered to ${recipient}.` };
}

export async function cancelCampaignAdmin(campaignId: string) {
  await requireAdmin();

  await db.newsletterCampaign.update({
    where: { id: campaignId },
    data: {
      status: "CANCELLED",
    },
  });

  revalidatePath("/admin/newsletter/campaigns");
  return { success: true, message: "Campaign dispatch cancelled." };
}

// ============================================================================
// 3. TEMPLATES MANAGEMENT
// ============================================================================

export async function getAdminTemplates() {
  await requireAdmin();

  return await db.newsletterTemplate.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export async function saveNewsletterTemplateAdmin(input: {
  id?: string;
  name: string;
  slug: string;
  category?: string;
  thumbnailUrl?: string;
  contentHtml: string;
  contentText?: string;
  contentJson?: any;
}) {
  await requireAdmin();

  const cleanSlug = input.slug.toLowerCase().trim().replace(/[^a-z0-9_-]/g, "-");

  const dataPayload: any = {
    name: input.name.trim(),
    slug: cleanSlug,
    category: input.category || "GENERAL",
    thumbnailUrl: input.thumbnailUrl || null,
    contentHtml: input.contentHtml,
    contentText: input.contentText || null,
    contentJson: input.contentJson || null,
  };

  let template;
  if (input.id) {
    template = await db.newsletterTemplate.update({
      where: { id: input.id },
      data: dataPayload,
    });
  } else {
    template = await db.newsletterTemplate.create({
      data: dataPayload,
    });
  }

  revalidatePath("/admin/newsletter/templates");
  return { success: true, message: "Template saved successfully.", template };
}

export async function deleteNewsletterTemplateAdmin(id: string) {
  await requireAdmin();

  await db.newsletterTemplate.delete({
    where: { id },
  });

  revalidatePath("/admin/newsletter/templates");
  return { success: true, message: "Template deleted." };
}

// ============================================================================
// 4. ANALYTICS & DELIVERABILITY OVERVIEW
// ============================================================================

export async function getNewsletterAnalyticsSummaryAdmin() {
  await requireAdmin();

  const [
    totalSubscribers,
    confirmedSubscribers,
    pendingSubscribers,
    unsubscribedCount,
    suppressedCount,
    totalCampaigns,
    totalSends,
    bouncedSends,
    complainedSends,
    totalOpens,
    totalClicks,
  ] = await Promise.all([
    db.subscriber.count(),
    db.subscriber.count({ where: { status: "SUBSCRIBED" } }),
    db.subscriber.count({ where: { status: "PENDING_CONFIRMATION" } }),
    db.subscriber.count({ where: { status: "UNSUBSCRIBED" } }),
    db.newsletterSuppression.count(),
    db.newsletterCampaign.count({ where: { status: "SENT" } }),
    db.newsletterSend.count(),
    db.newsletterSend.count({ where: { status: "BOUNCED" } }),
    db.newsletterSend.count({ where: { status: "COMPLAINED" } }),
    db.newsletterEvent.count({ where: { type: "OPEN" } }),
    db.newsletterEvent.count({ where: { type: "CLICK" } }),
  ]);

  const bounceRate = totalSends > 0 ? ((bouncedSends / totalSends) * 100).toFixed(2) : "0.00";
  const complaintRate = totalSends > 0 ? ((complainedSends / totalSends) * 100).toFixed(3) : "0.000";
  const openRate = totalSends > 0 ? ((totalOpens / totalSends) * 100).toFixed(1) : "0.0";
  const clickRate = totalSends > 0 ? ((totalClicks / totalSends) * 100).toFixed(1) : "0.0";

  // Deliverability Health Score (0 - 100)
  // Penalize for high bounce (>2%) and complaints (>0.1%)
  let healthScore = 100;
  const numBounce = parseFloat(bounceRate);
  const numComplaint = parseFloat(complaintRate);
  if (numBounce > 2) healthScore -= Math.min(40, (numBounce - 2) * 15);
  if (numComplaint > 0.1) healthScore -= Math.min(50, (numComplaint - 0.1) * 300);

  return {
    subscribers: {
      total: totalSubscribers,
      confirmed: confirmedSubscribers,
      pending: pendingSubscribers,
      unsubscribed: unsubscribedCount,
      suppressed: suppressedCount,
    },
    deliverability: {
      healthScore: Math.max(0, Math.round(healthScore)),
      totalCampaigns,
      totalSends,
      bouncedSends,
      complainedSends,
      bounceRate,
      complaintRate,
      openRate,
      clickRate,
    },
  };
}

// ============================================================================
// 5. SETTINGS
// ============================================================================

export async function getNewsletterSettingsAdmin() {
  await requireAdmin();

  const settings = await db.settings.findFirst();

  return {
    provider: getNewsletterProvider().name.toUpperCase(),
    defaultSenderName: settings?.newsletterFromName || SENDER_NAME,
    defaultSenderEmail: settings?.newsletterFromEmail || SENDER_EMAIL,
    sendingDomain: settings?.newsletterSendingDomain || "knotiqrugs.com",
    bounceThreshold: Number(settings?.newsletterAutoPauseBounce || 2),
    autoPauseOnSpike: true,
    welcomeSeriesEnabled: true,
    weeklyDigestEnabled: false,
    doubleOptInRequired: settings?.newsletterDoubleOptInRequired ?? true,
  };
}

export async function updateNewsletterSettingsAdmin(data: {
  provider?: string;
  defaultSenderName?: string;
  defaultSenderEmail?: string;
  sendingDomain?: string;
  bounceThreshold?: number;
  autoPauseOnSpike?: boolean;
  welcomeSeriesEnabled?: boolean;
  weeklyDigestEnabled?: boolean;
  doubleOptInRequired?: boolean;
}) {
  await requireAdmin();

  const existing = await db.settings.findFirst();

  const payload: any = {
    newsletterFromName: data.defaultSenderName || SENDER_NAME,
    newsletterFromEmail: data.defaultSenderEmail || SENDER_EMAIL,
    newsletterSendingDomain: data.sendingDomain || "knotiqrugs.com",
    newsletterAutoPauseBounce: data.bounceThreshold ?? 2,
    newsletterDoubleOptInRequired: data.doubleOptInRequired ?? true,
  };

  if (existing) {
    await db.settings.update({
      where: { id: existing.id },
      data: payload,
    });
  }

  revalidatePath("/admin/newsletter/settings");
  return { success: true, message: "Newsletter system settings saved." };
}
