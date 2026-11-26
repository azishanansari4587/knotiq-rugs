import { NextRequest, NextResponse } from "next/server";
import { executeRetentionCleanup } from "@/lib/tracking/db";
import { getCurrentSession } from "@/lib/auth-session";

async function handleRetention(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    let isAuthorized = false;

    // 1. Verify CRON_SECRET (Used by Vercel Cron or GitHub Actions / external cron scheduler)
    if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
      isAuthorized = true;
    } else {
      // 2. Or allow authenticated ADMIN session from the admin panel
      const session = await getCurrentSession().catch(() => null);
      if (session?.role === "ADMIN") {
        isAuthorized = true;
      }
    }

    if (!isAuthorized) {
      return new NextResponse(
        JSON.stringify({ error: "Unauthorized: Invalid or missing CRON_SECRET bearer token" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    const result = await executeRetentionCleanup(13);

    return new NextResponse(
      JSON.stringify({
        success: true,
        message: `Retention policy executed: Purged ${result.deletedCount} analytics records older than 13 months.`,
        retentionMonths: 13,
        deletedCount: result.deletedCount,
        executedAt: new Date().toISOString(),
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Retention cleanup error:", error);
    return new NextResponse(JSON.stringify({ error: "Failed to run retention cleanup" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

// Supports GET for standard Vercel Cron invocation and POST for manual / programmatic curl triggers
export async function GET(req: NextRequest) {
  return handleRetention(req);
}

export async function POST(req: NextRequest) {
  return handleRetention(req);
}
