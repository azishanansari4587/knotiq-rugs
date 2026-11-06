/* eslint-disable @typescript-eslint/no-explicit-any */
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getOrdersForAdmin } from "@/actions/order-tracking";
import AdminOrdersClient from "@/components/admin/orders/AdminOrdersClient";

export default async function AdminOrdersPage({
    searchParams,
}: {
    searchParams: Promise<{
        status?: string;
        search?: string;
        page?: string;
    }>;
}) {
    const cookieStore = await cookies();
    const userRole = cookieStore.get("userRole")?.value;

    if (userRole !== "ADMIN") {
        redirect("/");
    }

    const params = await searchParams;
    const page = parseInt(params.page || "1");
    const status = params.status as any;
    const search = params.search;

    const result = await getOrdersForAdmin({
        status,
        search,
        page,
        limit: 20,
    });

    if (!result.success) {
        return (
            <div className="p-8">
                <p className="text-red-600">Failed to load orders</p>
            </div>
        );
    }

    // Convert Prisma Decimal objects and nested records to plain serializable primitives for Client Components
    const sanitizedOrders = (result.orders || []).map((order: any) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        currency: order.currency || "INR",
        totalAmount: Number(order.totalAmount || 0),
        subtotal: Number(order.subtotal || 0),
        discountTotal: Number(order.discountTotal || 0),
        shippingTotal: Number(order.shippingTotal || 0),
        taxTotal: Number(order.taxTotal || 0),
        fxRate: order.fxRate ? Number(order.fxRate) : null,
        status: String(order.status),
        isPaid: Boolean(order.isPaid),
        createdAt: order.createdAt instanceof Date ? order.createdAt.toISOString() : String(order.createdAt),
        user: order.user
            ? {
                  id: order.user.id,
                  firstName: order.user.firstName || "",
                  lastName: order.user.lastName || null,
                  email: order.user.email || "",
              }
            : null,
        items: (order.items || []).map((item: any) => ({
            id: item.id,
            name: item.name,
            quantity: Number(item.quantity || 1),
            price: item.price ? Number(item.price) : undefined,
        })),
    }));

    return (
        <AdminOrdersClient
            orders={sanitizedOrders}
            pagination={
                result.pagination || {
                    page: 1,
                    limit: 20,
                    total: sanitizedOrders.length,
                    totalPages: 1,
                }
            }
            currentFilters={{ status, search, page }}
        />
    );
}
