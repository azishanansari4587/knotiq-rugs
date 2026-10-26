import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";

export const STOCK_RESERVATION_TIMEOUT_MINUTES = 30;

interface CartItemForStock {
    variantId?: string | null;
    quantity: number;
    product: {
        name: string;
    };
}

/**
 * Atomically reserve stock inside an ongoing Prisma transaction.
 * Uses conditional decrement (stock >= quantity). If any item fails, throws an error to roll back the entire transaction.
 */
export async function reserveCartStockInTransaction(
    tx: Prisma.TransactionClient,
    items: CartItemForStock[]
): Promise<void> {
    for (const item of items) {
        if (item.variantId) {
            const result = await tx.productVariant.updateMany({
                where: {
                    id: item.variantId,
                    stock: { gte: item.quantity },
                },
                data: {
                    stock: { decrement: item.quantity },
                },
            });

            if (result.count === 0) {
                throw new Error(
                    `Insufficient stock for "${item.product.name}". Another buyer may have just completed purchase.`
                );
            }
        }
    }
}

/**
 * Restores stock for an unpaid or cancelled order and marks the order CANCELLED.
 * Accepts an optional existing transaction client.
 */
export async function releaseOrderStock(
    orderId: string,
    existingTx?: Prisma.TransactionClient,
    options?: { force?: boolean }
): Promise<boolean> {
    const run = async (tx: Prisma.TransactionClient) => {
        const order = await tx.order.findUnique({
            where: { id: orderId },
            include: { items: true },
        });

        if (!order) {
            return false;
        }

        if (!options?.force && !existingTx && (order.isPaid || order.status === "CANCELLED")) {
            return false;
        }

        for (const item of order.items) {
            if (item.variantId) {
                await tx.productVariant.update({
                    where: { id: item.variantId },
                    data: {
                        stock: { increment: item.quantity },
                    },
                });
            }
        }

        await tx.order.update({
            where: { id: orderId },
            data: {
                status: "CANCELLED",
            },
        });

        return true;
    };

    if (existingTx) {
        return await run(existingTx);
    } else {
        return await db.$transaction(run);
    }
}

/**
 * Sweeps all pending, unpaid orders older than expiryMinutes and restores their reserved inventory.
 */
export async function releaseExpiredOrdersStock(
    expiryMinutes: number = STOCK_RESERVATION_TIMEOUT_MINUTES
): Promise<{ releasedCount: number; orderIds: string[] }> {
    const cutoffDate = new Date(Date.now() - expiryMinutes * 60 * 1000);

    const expiredOrders = await db.order.findMany({
        where: {
            status: "PENDING",
            isPaid: false,
            createdAt: { lte: cutoffDate },
        },
        select: { id: true },
    });

    const releasedOrderIds: string[] = [];

    for (const order of expiredOrders) {
        try {
            const released = await releaseOrderStock(order.id);
            if (released) {
                releasedOrderIds.push(order.id);
            }
        } catch (error) {
            console.error(`[Stock Release] Failed to release stock for order ${order.id}:`, error);
        }
    }

    return {
        releasedCount: releasedOrderIds.length,
        orderIds: releasedOrderIds,
    };
}
