import { NextResponse } from "next/server";
import { releaseExpiredOrdersStock } from "@/lib/checkout/stock";

export const dynamic = "force-dynamic";

/**
 * Cron Endpoint: Release stock for expired, unpaid pending checkout orders
 *
 * Frequency recommendation: every 10-15 minutes
 * Protected by CRON_SECRET authorization header or ?secret= query parameter.
 */
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const authHeader = request.headers.get("authorization");
        const secretParam = searchParams.get("secret");

        const expectedSecret = process.env.CRON_SECRET;

        // Verify authentication secret if configured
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
        } else if (process.env.NODE_ENV === "production") {
            console.warn(
                "[Cron Release Stock] Warning: CRON_SECRET is not configured in production environment."
            );
        }

        const expiryMinutes = parseInt(searchParams.get("minutes") || "30", 10);
        const result = await releaseExpiredOrdersStock(expiryMinutes);

        return NextResponse.json({
            success: true,
            message: `Successfully released stock for ${result.releasedCount} expired order(s).`,
            timestamp: new Date().toISOString(),
            ...result,
        });
    } catch (error: unknown) {
        console.error("[Cron Release Stock] Uncaught error releasing stock:", error);
        return NextResponse.json(
            { error: (error as Error)?.message || "Internal server error releasing expired stock." },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    return GET(request);
}
