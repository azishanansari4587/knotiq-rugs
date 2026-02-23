"use server";

import { db } from "@/lib/db";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { OrderStatus } from "@prisma/client";

/**
 * Get current user from cookies
 */
async function getCurrentUser() {
    const cookieStore = await cookies();
    const userId = cookieStore.get("userId")?.value;
    const userRole = cookieStore.get("userRole")?.value;

    return { userId, userRole };
}

/**
 * Get order with full tracking details
 */
export async function getOrderWithTracking(orderId: string) {
    try {
        const { userId, userRole } = await getCurrentUser();

        if (!userId) {
            return { success: false, error: "Unauthorized" };
        }

        const order = await db.order.findUnique({
            where: { id: orderId },
            include: {
                items: {
                    include: {
                        product: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                            },
                        },
                    },
                },
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });

        if (!order) {
            return { success: false, error: "Order not found" };
        }

        // Verify user owns this order (unless admin)
        if (userRole !== "ADMIN" && order.userId !== userId) {
            return { success: false, error: "Unauthorized" };
        }

        // Parse shipping address
        let shippingAddress;
        try {
            shippingAddress = JSON.parse(order.shippingAddress);
        } catch {
            shippingAddress = { street: order.shippingAddress };
        }

        // Build tracking timeline
        const timeline = buildOrderTimeline(order);

        return {
            success: true,
            order: {
                ...order,
                shippingAddress,
                timeline,
            },
        };
    } catch (error) {
        console.error("Error fetching order:", error);
        return { success: false, error: "Failed to fetch order" };
    }
}

/**
 * Build order tracking timeline based on status
 */
function buildOrderTimeline(order: any) {
    const timeline = [
        {
            status: "PENDING" as OrderStatus,
            label: "Order Placed",
            description: "Your order has been received",
            timestamp: order.createdAt,
            completed: true,
        },
        {
            status: "PROCESSING" as OrderStatus,
            label: "Processing",
            description: order.isPaid
                ? "Payment confirmed, preparing your order"
                : "Awaiting payment confirmation",
            timestamp: order.isPaid ? order.updatedAt : null,
            completed: ["PROCESSING", "SHIPPED", "DELIVERED"].includes(order.status),
        },
        {
            status: "SHIPPED" as OrderStatus,
            label: "Shipped",
            description: order.trackingNumber
                ? `Tracking: ${order.trackingNumber}`
                : "Your order is on the way",
            timestamp: order.status === "SHIPPED" ? order.updatedAt : null,
            completed: ["SHIPPED", "DELIVERED"].includes(order.status),
        },
        {
            status: "DELIVERED" as OrderStatus,
            label: "Delivered",
            description: order.estimatedDelivery
                ? `Estimated: ${new Date(order.estimatedDelivery).toLocaleDateString()}`
                : "Order will be delivered soon",
            timestamp: order.status === "DELIVERED" ? order.updatedAt : null,
            completed: order.status === "DELIVERED",
        },
    ];

    // Add cancelled status if applicable
    if (order.status === "CANCELLED") {
        timeline.push({
            status: "CANCELLED" as OrderStatus,
            label: "Cancelled",
            description: "Order has been cancelled",
            timestamp: order.updatedAt,
            completed: true,
        });
    }

    return timeline;
}

/**
 * Update order tracking information (Admin only)
 */
export async function updateOrderTracking(
    orderId: string,
    data: {
        trackingNumber?: string;
        estimatedDelivery?: Date;
    }
) {
    try {
        const { userId, userRole } = await getCurrentUser();
        if (!userId || userRole !== "ADMIN") {
            return { success: false, error: "Unauthorized" };
        }

        const order = await db.order.update({
            where: { id: orderId },
            data: {
                trackingNumber: data.trackingNumber,
                estimatedDelivery: data.estimatedDelivery,
            },
        });

        revalidatePath("/admin/orders");
        revalidatePath(`/orders/${orderId}`);

        return {
            success: true,
            message: "Tracking information updated successfully",
            order,
        };
    } catch (error) {
        console.error("Error updating tracking:", error);
        return { success: false, error: "Failed to update tracking" };
    }
}

/**
 * Update order status (Admin only)
 */
export async function updateOrderStatus(orderId: string, status: OrderStatus) {
    try {
        const { userId, userRole } = await getCurrentUser();
        if (!userId || userRole !== "ADMIN") {
            return { success: false, error: "Unauthorized" };
        }

        // Validate status transition
        const order = await db.order.findUnique({
            where: { id: orderId },
        });

        if (!order) {
            return { success: false, error: "Order not found" };
        }

        // Update order status
        const updatedOrder = await db.order.update({
            where: { id: orderId },
            data: { status },
        });

        revalidatePath("/admin/orders");
        revalidatePath(`/orders/${orderId}`);

        return {
            success: true,
            message: "Order status updated successfully",
            order: updatedOrder,
        };
    } catch (error) {
        console.error("Error updating status:", error);
        return { success: false, error: "Failed to update status" };
    }
}

/**
 * Get all orders for admin with filters
 */
export async function getOrdersForAdmin(filters?: {
    status?: OrderStatus;
    search?: string;
    page?: number;
    limit?: number;
}) {
    try {
        const { userId, userRole } = await getCurrentUser();
        if (!userId || userRole !== "ADMIN") {
            return { success: false, error: "Unauthorized" };
        }

        const page = filters?.page || 1;
        const limit = filters?.limit || 20;
        const skip = (page - 1) * limit;

        const where: any = {};

        if (filters?.status) {
            where.status = filters.status;
        }

        if (filters?.search) {
            where.OR = [
                { orderNumber: { equals: parseInt(filters.search) || 0 } },
                { user: { email: { contains: filters.search } } },
                { user: { firstName: { contains: filters.search } } },
            ];
        }

        const [orders, total] = await Promise.all([
            db.order.findMany({
                where,
                include: {
                    user: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                        },
                    },
                    items: {
                        select: {
                            id: true,
                            quantity: true,
                        },
                    },
                },
                orderBy: { createdAt: "desc" },
                skip,
                take: limit,
            }),
            db.order.count({ where }),
        ]);

        return {
            success: true,
            orders,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    } catch (error) {
        console.error("Error fetching orders:", error);
        return { success: false, error: "Failed to fetch orders" };
    }
}

/**
 * Clear cart after successful payment
 */
export async function clearCartAfterPayment(userId: string, orderId: string) {
    try {
        console.log("🧹 Clearing cart for userId:", userId, "orderId:", orderId);

        // Verify order exists and belongs to user
        const order = await db.order.findUnique({
            where: { id: orderId },
        });

        if (!order) {
            console.log("❌ Order not found:", orderId);
            return { success: false, error: "Order not found" };
        }

        if (order.userId !== userId) {
            console.log("❌ Order doesn't belong to user");
            return { success: false, error: "Unauthorized" };
        }

        // Get user's cart
        const cart = await db.cart.findUnique({
            where: { userId },
            include: {
                items: true,
            },
        });

        if (!cart) {
            console.log("ℹ️ No cart found for user");
            return { success: true, message: "No cart to clear" };
        }

        console.log("🗑️ Deleting", cart.items.length, "cart items");

        // Delete all cart items
        const deleted = await db.cartItem.deleteMany({
            where: { cartId: cart.id },
        });

        console.log("✅ Deleted", deleted.count, "cart items");

        revalidatePath("/cart");

        return {
            success: true,
            message: "Cart cleared successfully",
            deletedCount: deleted.count,
        };
    } catch (error) {
        console.error("❌ Error clearing cart:", error);
        return { success: false, error: "Failed to clear cart" };
    }
}
