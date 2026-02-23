/* eslint-disable @typescript-eslint/no-explicit-any */
import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getOrderWithTracking } from "@/actions/order-tracking";
import OrderTrackingClient from "@/components/order/OrderTrackingClient";

export default async function OrderTrackingPage({
    params,
}: {
    params: { orderId: string };
}) {
    // Check authentication via cookies
    const cookieStore = await cookies();
    const userId = cookieStore.get("userId")?.value;

    if (!userId) {
        redirect("/auth/login"); // or /login depending on your routes, assuming /auth/login based on previous code
    }

    const result = await getOrderWithTracking(params.orderId);

    if (!result.success || !result.order) {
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
        // Ensure other fields match if necessary, but totalAmount was the main error
    };

    return <OrderTrackingClient order={formattedOrder} />;
}
