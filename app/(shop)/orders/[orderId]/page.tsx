import { notFound, redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth-session";
import { getOrderWithTracking } from "@/actions/order-tracking";
import OrderTrackingClient from "@/components/order/OrderTrackingClient";

export default async function OrderTrackingPage({
    params,
}: {
    params: Promise<{ orderId: string }> | { orderId: string };
}) {
    const resolvedParams = await Promise.resolve(params);
    const session = await getCurrentSession();

    if (!session?.userId) {
        redirect("/login");
    }

    const result = await getOrderWithTracking(resolvedParams.orderId);

    if (!result.success || !result.order) {
        notFound();
    }

    const orderData = result.order as any;
    // Transform Decimal to number for the client component
    const formattedOrder = {
        ...orderData,
        totalAmount: Number(orderData.totalAmount || 0),
        subtotal: Number(orderData.subtotal || 0),
        discountTotal: Number(orderData.discountTotal || 0),
        shippingTotal: Number(orderData.shippingTotal || 0),
        taxTotal: Number(orderData.taxTotal || 0),
        items: orderData.items.map((item: any) => ({
            ...item,
            price: Number(item.price),
        })),
    };

    return <OrderTrackingClient order={formattedOrder} />;
}
