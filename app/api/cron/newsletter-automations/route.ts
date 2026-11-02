import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getNewsletterProvider } from "@/lib/newsletter/provider";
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

    // 1. Fetch active automations with their steps
    const activeAutomations = await db.newsletterAutomation.findMany({
      where: { isActive: true },
      include: {
        steps: {
          orderBy: { stepOrder: "asc" },
          include: { template: true },
        },
      },
    });

    if (activeAutomations.length === 0) {
      return NextResponse.json({ message: "No active automations." });
    }

    // 2. Fetch suppressed emails
    const suppressions = await db.newsletterSuppression.findMany({
      select: { emailNormalized: true },
    });
    const suppressedSet = new Set(suppressions.map((s) => s.emailNormalized));

    let enrolledCount = 0;
    let stepsExecuted = 0;

    for (const automation of activeAutomations) {
      if (automation.steps.length === 0) continue;

      // Auto-enroll new subscribers for WELCOME_SERIES
      if (automation.triggerType === "WELCOME_SERIES") {
        const existingRunSubs = await db.newsletterAutomationRun.findMany({
          where: { automationId: automation.id },
          select: { subscriberId: true },
        });
        const enrolledSubIds = new Set(existingRunSubs.map((r) => r.subscriberId));

        const newSubscribers = await db.subscriber.findMany({
          where: {
            status: "SUBSCRIBED",
            isActive: true,
            id: { notIn: Array.from(enrolledSubIds) },
          },
          take: 50,
        });

        const firstStep = automation.steps[0];
        const initialDelayMs = (firstStep?.delayHours || 0) * 3600 * 1000;
        const firstRunAt = new Date(now.getTime() + initialDelayMs);

        for (const sub of newSubscribers) {
          const norm = (sub.emailNormalized || sub.email).toLowerCase().trim();
          if (suppressedSet.has(norm)) continue;

          await db.newsletterAutomationRun.create({
            data: {
              automationId: automation.id,
              subscriberId: sub.id,
              currentStep: 1,
              status: "ACTIVE",
              nextRunAt: firstRunAt,
            },
          });
          enrolledCount++;
        }
      }

      // Process due automation steps
      const dueRuns = await db.newsletterAutomationRun.findMany({
        where: {
          automationId: automation.id,
          status: "ACTIVE",
          nextRunAt: { lte: now },
        },
        include: { subscriber: true },
        take: 30,
      });

      for (const run of dueRuns) {
        const sub = run.subscriber;
        const norm = (sub.emailNormalized || sub.email).toLowerCase().trim();

        // Check suppression / unsubscribed
        if (suppressedSet.has(norm) || sub.status !== "SUBSCRIBED" || !sub.isActive) {
          await db.newsletterAutomationRun.update({
            where: { id: run.id },
            data: { status: "CANCELLED" },
          });
          continue;
        }

        const step = automation.steps.find((s) => s.stepOrder === run.currentStep);
        if (!step) {
          // No more steps -> mark completed
          await db.newsletterAutomationRun.update({
            where: { id: run.id },
            data: {
              status: "COMPLETED",
              completedAt: new Date(),
              nextRunAt: null,
            },
          });
          continue;
        }

        // Prepare email
        const unsubToken = generateNewsletterToken(norm, "UNSUB", sub.id, 90);
        const prefsToken = generateNewsletterToken(norm, "PREFS", sub.id, 60);
        const unsubUrl = `${SITE_URL}/${sub.locale}/unsubscribe?token=${unsubToken}`;
        const prefsUrl = `${SITE_URL}/${sub.locale}/newsletter/preferences?token=${prefsToken}`;
        const oneClickUnsubUrl = `${SITE_URL}/api/newsletter/unsubscribe-one-click?token=${unsubToken}`;

        let html = step.contentHtml || step.template?.contentHtml || "";
        html = html
          .replace(/\{\{\s*UNSUBSCRIBE_URL\s*\}\}/g, unsubUrl)
          .replace(/\{\{\s*PREFERENCES_URL\s*\}\}/g, prefsUrl)
          .replace(/\{\{\s*SUBSCRIBER_NAME\s*\}\}/g, sub.name || "Collector")
          .replace(/\{\{\s*EMAIL\s*\}\}/g, norm);

        await getNewsletterProvider().sendEmail({
          to: norm,
          subject: step.subject,
          html,
          fromName: SENDER_NAME,
          fromEmail: SENDER_EMAIL,
          headers: {
            "List-Unsubscribe": `<${oneClickUnsubUrl}>, <mailto:${SENDER_EMAIL}?subject=unsubscribe>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        });

        stepsExecuted++;

        // Calculate next step
        const nextStepIndex = run.currentStep + 1;
        const nextStep = automation.steps.find((s) => s.stepOrder === nextStepIndex);

        if (nextStep) {
          const nextRunDate = new Date(now.getTime() + (nextStep.delayHours || 24) * 3600 * 1000);
          await db.newsletterAutomationRun.update({
            where: { id: run.id },
            data: {
              currentStep: nextStepIndex,
              nextRunAt: nextRunDate,
            },
          });
        } else {
          await db.newsletterAutomationRun.update({
            where: { id: run.id },
            data: {
              status: "COMPLETED",
              completedAt: new Date(),
              nextRunAt: null,
            },
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      enrolledCount,
      stepsExecuted,
    });
  } catch (error) {
    console.error("[Cron Newsletter Automations] Error:", error);
    return NextResponse.json(
      { error: "Automation dispatch error", details: String(error) },
      { status: 500 }
    );
  }
}

