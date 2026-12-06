import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth-session";
import { getOrderById } from "@/actions/checkout";
import OrderSuccessClient from "@/components/order/OrderSuccessClient";

interface OrderSuccessPageProps {
    searchParams: Promise<{
        orderId?: string;
        payment_intent?: string;
        redirect_status?: string;
    }>;
}

export default async function OrderSuccessPage({ searchParams }: OrderSuccessPageProps) {
    const params = await searchParams;
    const orderId = params.orderId;
    const paymentIntent = params.payment_intent;
    const redirectStatus = params.redirect_status;

    if (!orderId) {
        redirect("/");
    }

    // Cryptographically signed session verification
    const session = await getCurrentSession();
    if (!session?.userId) {
        redirect("/login");
    }

    // Read-only order fetch with ownership/admin check
    const order = await getOrderById(orderId);

    if (!order || (order.userId !== session.userId && session.role !== "ADMIN")) {
        redirect("/");
    }

    // Parse shipping address safely
    let shippingAddress;
    try {
        shippingAddress = JSON.parse(order.shippingAddress);
    } catch {
        shippingAddress = { street: order.shippingAddress };
    }

    return (
        <OrderSuccessClient
            order={{
                id: order.id,
                orderNumber: order.orderNumber,
                totalAmount: Number(order.totalAmount),
                status: order.status,
                isPaid: order.isPaid,
                createdAt: order.createdAt,
                items: order.items.map((item) => ({
                    id: item.id,
                    name: item.name,
                    image: item.image,
                    size: item.size,
                    color: item.color,
                    quantity: item.quantity,
                    price: Number(item.price),
                })),
                shippingAddress,
            }}
            paymentIntentId={paymentIntent}
            redirectStatus={redirectStatus}
        />
    );
}
