import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";
import { INSTALLMENT_STATUS, DEFAULT_PAYMENT_LINK_VALIDITY_DAYS } from "@/lib/milestone-plan/constants";
import { sendMilestoneStage2DueEmail, sendMilestoneStage3DueEmail } from "@/lib/milestone-plan/emails";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    let remindersStage2Sent = 0;
    let remindersStage3Sent = 0;
    let refreshedTokensCount = 0;

    // 1. Check Stage 2 DUE installments where link expired -> Refresh token & re-notify
    const expiredStage2 = await (db as any).paymentInstallment.findMany({
      where: {
        stage: 2,
        status: INSTALLMENT_STATUS.DUE,
        paymentLinkExpiry: { lt: now },
      },
      include: { plan: true },
    });

    for (const inst of expiredStage2) {
      const newToken = crypto.randomBytes(32).toString("hex");
      const newExpiry = new Date(Date.now() + DEFAULT_PAYMENT_LINK_VALIDITY_DAYS * 24 * 60 * 60 * 1000);

      await (db as any).paymentInstallment.update({
        where: { id: inst.id },
        data: {
          paymentLinkToken: newToken,
          paymentLinkExpiry: newExpiry,
        },
      });

      await (db as any).paymentPlanEvent.create({
        data: {
          planId: inst.planId,
          actor: "CRON",
          type: "STAGE_2_LINK_REFRESHED",
          metadata: {
            oldToken: inst.paymentLinkToken,
            newToken,
            newExpiry: newExpiry.toISOString(),
          },
        },
      });

      sendMilestoneStage2DueEmail(inst.plan.orderId, newToken).catch(console.error);
      refreshedTokensCount++;
    }

    // 2. Check Stage 3 DUE installments where due date is reached or link expired
    const overdueStage3 = await (db as any).paymentInstallment.findMany({
      where: {
        stage: 3,
        status: INSTALLMENT_STATUS.DUE,
        dueAt: { lt: now },
      },
      include: { plan: true },
    });

    for (const inst of overdueStage3) {
      let token = inst.paymentLinkToken;
      if (!token || (inst.paymentLinkExpiry && inst.paymentLinkExpiry < now)) {
        token = crypto.randomBytes(32).toString("hex");
        const newExpiry = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
        await (db as any).paymentInstallment.update({
          where: { id: inst.id },
          data: {
            paymentLinkToken: token,
            paymentLinkExpiry: newExpiry,
          },
        });
        refreshedTokensCount++;
      }

      // Send reminder
      sendMilestoneStage3DueEmail(inst.plan.orderId, token).catch(console.error);
      remindersStage3Sent++;
    }

    return NextResponse.json({
      success: true,
      timestamp: now.toISOString(),
      summary: {
        refreshedTokensCount,
        remindersStage2Sent,
        remindersStage3Sent,
      },
    });
  } catch (error: any) {
    console.error("[Milestone Cron Error]", error);
    return NextResponse.json({ error: error.message || "Cron execution failed" }, { status: 500 });
  }
}

