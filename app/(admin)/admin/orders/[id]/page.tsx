import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getOrderWithTracking } from "@/actions/order-tracking";
import AdminOrderDetailsClient from "@/components/admin/orders/AdminOrderDetailsClient";

export default async function AdminOrderDetailsPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;

    // Debug logging
    console.log(`🔍 [AdminOrderDetails] Viewing order: ${id}`);

    const cookieStore = await cookies();
    const userRole = cookieStore.get("userRole")?.value;

    console.log(`👤 [AdminOrderDetails] User Role: ${userRole}`);

    if (userRole !== "ADMIN") {
        console.log("❌ [AdminOrderDetails] Unauthorized access attempt");
        redirect("/");
    }

    const result = await getOrderWithTracking(id);

    if (!result.success || !result.order) {
        console.error(`❌ [AdminOrderDetails] Order fetch failed for ID ${id}:`, result.error);
        notFound();
    }

    // Transform Decimal to number for the client component
    const formattedOrder = {
        ...result.order,
        totalAmount: Number(result.order.totalAmount),
        items: result.order.items.map((item: any) => ({
            ...item,
            price: Number(item.price),
        })),
    };

    return <AdminOrderDetailsClient order={formattedOrder} />;
}
