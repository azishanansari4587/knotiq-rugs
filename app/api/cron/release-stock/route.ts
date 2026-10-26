import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { releaseOrderStock } from "@/lib/checkout/stock";

export const runtime = "nodejs";

/**
 * Abandoned Checkout Cleanup & Stock Release Cron
 * - Releases reserved inventory on unpaid orders older than 60 minutes
 * - Marks Order paymentStatus to EXPIRED
 * - Logs audit trail via OrderEvent
 */
export async function GET(req: NextRequest) {
    try {
        const authHeader = req.headers.get("authorization");
        const cronSecret = process.env.CRON_SECRET;

        // Verify CRON_SECRET if configured in production
        if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const expirationThreshold = new Date(Date.now() - 60 * 60 * 1000); // 60 minutes ago

        // Find pending unpaid orders older than 60 minutes
        const expiredOrders = await db.order.findMany({
            where: {
                isPaid: false,
                paymentStatus: "PENDING",
                status: "PENDING",
                createdAt: {
                    lt: expirationThreshold,
                },
            },
            select: {
                id: true,
                orderNumber: true,
                createdAt: true,
            },
            take: 100,
        });

        let releasedCount = 0;

        for (const order of expiredOrders) {
            try {
                // 1. Release inventory reservations
                await releaseOrderStock(order.id);

                // 2. Mark order as EXPIRED
                await (db as any).order.update({
                    where: { id: order.id },
                    data: {
                        paymentStatus: "EXPIRED",
                        status: "CANCELLED",
                    },
                });

                // 3. Log audit event
                await (db as any).orderEvent.create({
                    data: {
                        orderId: order.id,
                        type: "EXPIRED",
                        actor: "CRON",
                        data: {
                            reason: "Checkout abandoned / payment timeout after 60 minutes",
                            orderNumber: order.orderNumber,
                        },
                    },
                });

                releasedCount++;
            } catch (err) {
                console.error(`[Stock Release Cron] Failed to release order ${order.id}:`, err);
            }
        }

        return NextResponse.json({
            success: true,
            scanned: expiredOrders.length,
            released: releasedCount,
            timestamp: new Date().toISOString(),
        });
    } catch (error: any) {
        console.error("[Stock Release Cron] Uncaught error:", error);
        return NextResponse.json({ error: error.message || "Failed to process stock release" }, { status: 500 });
    }
}
