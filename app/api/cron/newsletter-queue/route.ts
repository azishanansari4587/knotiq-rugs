import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getNewsletterProvider, BatchSendItem } from "@/lib/newsletter/provider";
import { generateNewsletterToken } from "@/lib/newsletter/tokens";
import { SITE_URL, SENDER_NAME, SENDER_EMAIL } from "@/lib/newsletter/constants";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const authHeader = request.headers.get("authorization");
    const secretParam = searchParams.get("secret");
    const expectedSecret = process.env.CRON_SECRET;

    if (expectedSecret) {
      const bearerToken = authHeader?.startsWith("Bearer ")
        ? authHeader.substring(7).trim()
        : null;
      const isAuthorized = bearerToken === expectedSecret || secretParam === expectedSecret;

      if (!isAuthorized) {
        return NextResponse.json(
          { error: "Unauthorized: Invalid or missing cron secret." },
          { status: 401 }
        );
      }
    }

    const now = new Date();

    // 1. Fetch campaigns due to be sent
    const campaignsToSend = await db.newsletterCampaign.findMany({
      where: {
        status: { in: ["SCHEDULED", "SENDING"] },
        OR: [
          { scheduledAt: { lte: now } },
          { scheduledAt: null, status: "SENDING" },
        ],
      },
      take: 2, // Process up to 2 campaigns per cron invocation to prevent timeouts
    });

    if (campaignsToSend.length === 0) {
      return NextResponse.json({ message: "No campaigns scheduled for dispatch." });
    }

    // 2. Fetch all suppressed emails in memory for fast lookup
    const suppressions = await db.newsletterSuppression.findMany({
      select: { emailNormalized: true },
    });
    const suppressedSet = new Set(suppressions.map((s) => s.emailNormalized));

    const results = [];

    for (const campaign of campaignsToSend) {
      // Mark as SENDING if not already
      if (campaign.status !== "SENDING") {
        await db.newsletterCampaign.update({
          where: { id: campaign.id },
          data: { status: "SENDING" },
        });
      }

      // 3. Query eligible subscribers based on segment filter
      const filter = (campaign.segmentFilter as Record<string, unknown>) || {};
      const targetLocale = (filter.locale as string) || undefined;
      const targetCountry = (filter.country as string) || undefined;
      const targetType = (filter.type as "RETAIL" | "TRADE" | "DESIGNER") || undefined;
      const minScore = typeof filter.minScore === "number" ? filter.minScore : 0;

      const eligibleSubscribers = await db.subscriber.findMany({
        where: {
          status: "SUBSCRIBED",
          isActive: true,
          engagementScore: { gte: minScore },
          ...(targetLocale ? { locale: targetLocale } : {}),
          ...(targetCountry ? { country: targetCountry } : {}),
          ...(targetType ? { type: targetType } : {}),
        },
      });

      // Filter out suppressions & already-sent subscribers for this campaign
      const existingSends = await db.newsletterSend.findMany({
        where: { campaignId: campaign.id },
        select: { subscriberId: true },
      });
      const sentSubscriberIds = new Set(existingSends.map((s) => s.subscriberId));

      const pendingSubscribers = eligibleSubscribers.filter((sub) => {
        const norm = (sub.emailNormalized || sub.email).toLowerCase().trim();
        return !suppressedSet.has(norm) && !sentSubscriberIds.has(sub.id);
      });

      if (pendingSubscribers.length === 0) {
        // All recipients processed for this campaign
        await db.newsletterCampaign.update({
          where: { id: campaign.id },
          data: {
            status: "SENT",
            sentAt: new Date(),
          },
        });
        results.push({ campaignId: campaign.id, status: "COMPLETED", sentCount: 0 });
        continue;
      }

      // Batch send in slices of 50
      const BATCH_SIZE = 50;
      const currentBatch = pendingSubscribers.slice(0, BATCH_SIZE);

      // Create queued send records
      const sendRecords = await Promise.all(
        currentBatch.map((sub) =>
          db.newsletterSend.upsert({
            where: {
              campaignId_subscriberId: {
                campaignId: campaign.id,
                subscriberId: sub.id,
              },
            },
            update: {},
            create: {
              campaignId: campaign.id,
              subscriberId: sub.id,
              status: "QUEUED",
            },
          })
        )
      );

      // Prepare batch email payloads with personalized RFC 8058 tokens and click wrappers
      const batchItems: BatchSendItem[] = currentBatch.map((sub, index) => {
        const sendRecord = sendRecords[index];
        const email = (sub.emailNormalized || sub.email).toLowerCase().trim();
        const unsubToken = generateNewsletterToken(email, "UNSUB", sub.id, 90);
        const prefsToken = generateNewsletterToken(email, "PREFS", sub.id, 60);

        const unsubUrl = `${SITE_URL}/${sub.locale}/unsubscribe?token=${unsubToken}`;
        const prefsUrl = `${SITE_URL}/${sub.locale}/newsletter/preferences?token=${prefsToken}`;
        const oneClickUnsubUrl = `${SITE_URL}/api/newsletter/unsubscribe-one-click?token=${unsubToken}`;
        const trackingPixel = `<img src="${SITE_URL}/api/newsletter/track/open?s=${sendRecord.id}" width="1" height="1" alt="" style="display:none;width:1px;height:1px;border:0;" />`;

        // Check for locale variant in campaign
        const variants = (campaign.localeVariants as Record<string, { subject?: string; contentHtml?: string }>) || {};
        const subject = (variants[sub.locale]?.subject) || campaign.subject;
        let htmlBody = (variants[sub.locale]?.contentHtml) || campaign.contentHtml;

        // Replace placeholders and append tracking pixel
        htmlBody = htmlBody
          .replace(/\{\{\s*UNSUBSCRIBE_URL\s*\}\}/g, unsubUrl)
          .replace(/\{\{\s*PREFERENCES_URL\s*\}\}/g, prefsUrl)
          .replace(/\{\{\s*SUBSCRIBER_NAME\s*\}\}/g, sub.name || "Collector")
          .replace(/\{\{\s*EMAIL\s*\}\}/g, email);

        if (!htmlBody.includes("/api/newsletter/track/open")) {
          htmlBody += trackingPixel;
        }

        return {
          to: email,
          subject,
          html: htmlBody,
          fromName: campaign.fromName || SENDER_NAME,
          fromEmail: campaign.fromEmail || SENDER_EMAIL,
          replyTo: campaign.replyTo || undefined,
          headers: {
            "List-Unsubscribe": `<${oneClickUnsubUrl}>, <mailto:${SENDER_EMAIL}?subject=unsubscribe>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
          tags: [
            { name: "campaign_id", value: campaign.id },
            { name: "send_id", value: sendRecord.id },
          ],
        };
      });

      // Dispatch via provider
      const sendResult = await getNewsletterProvider().sendBatch(batchItems);

      // Update send records with provider results
      await Promise.all(
        sendResult.results.map(async (res, i) => {
          const sendRecord = sendRecords[i];
          if (res.messageId) {
            await db.newsletterSend.update({
              where: { id: sendRecord.id },
              data: {
                status: "SENT",
                providerMessageId: res.messageId,
                sentAt: new Date(),
              },
            });
          } else {
            await db.newsletterSend.update({
              where: { id: sendRecord.id },
              data: {
                status: "FAILED",
                error: res.error || "Provider delivery failed",
              },
            });
          }
        })
      );

      // Check if campaign is completed or still has remaining batches
      const remainingCount = pendingSubscribers.length - currentBatch.length;
      if (remainingCount <= 0) {
        await db.newsletterCampaign.update({
          where: { id: campaign.id },
          data: {
            status: "SENT",
            sentAt: new Date(),
          },
        });
      }

      results.push({
        campaignId: campaign.id,
        batchSent: currentBatch.length,
        remainingCount,
        status: remainingCount <= 0 ? "SENT" : "PARTIAL_SENDING",
      });
    }

    return NextResponse.json({ success: true, processed: results });
  } catch (error) {
    console.error("[Cron Newsletter Queue] Dispatcher error:", error);
    return NextResponse.json(
      { error: "Internal cron dispatch error", details: String(error) },
      { status: 500 }
    );
  }
}
