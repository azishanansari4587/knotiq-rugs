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

    // Convert Decimal to number for client component
    const ordersWithNumbers = (result.orders || []).map((order) => ({
        ...order,
        totalAmount: Number(order.totalAmount),
    }));

    return (
        <AdminOrdersClient
            orders={ordersWithNumbers}
            pagination={
                result.pagination || {
                    page: 1,
                    limit: 20,
                    total: ordersWithNumbers.length,
                    totalPages: 1,
                }
            }
            currentFilters={{ status, search, page }}
        />
    );
}
