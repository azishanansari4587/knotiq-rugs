import { redirect } from "next/navigation";
import { cookies } from "next/headers";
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

    const cookieStore = await cookies();
    const userId = cookieStore.get("userId")?.value;

    if (!userId) {
        redirect("/login");
    }

    const order = await getOrderById(orderId);

    if (!order || order.userId !== userId) {
        redirect("/");
    }

    // Verify payment and clear cart based on payment method
    let shouldClearCart = false;

    console.log("🔍 Payment Verification Check:", {
        orderId,
        userId,
        isPaid: order.isPaid,
        hasPaymentIntent: !!paymentIntent,
        redirectStatus,
    });

    if (order.isPaid) {
        // Order already marked as paid (COD or webhook processed)
        console.log("✅ Order already paid - clearing cart");
        shouldClearCart = true;
    } else if (paymentIntent && redirectStatus === "succeeded") {
        // Stripe payment - verify from Stripe API
        console.log("🔍 Verifying Stripe payment intent...");
        const { verifyStripePayment } = await import("@/actions/checkout");
        const verificationResult = await verifyStripePayment(paymentIntent);

        console.log("💳 Stripe verification result:", verificationResult);

        if (verificationResult.success && verificationResult.isPaid) {
            console.log("✅ Stripe payment verified - clearing cart");
            shouldClearCart = true;
        } else {
            console.log("⚠️ Stripe payment not verified - keeping cart safe");
        }
    }

    if (shouldClearCart) {
        console.log("🧹 Clearing cart...");
        const { clearCartAfterPayment } = await import("@/actions/order-tracking");
        const result = await clearCartAfterPayment(userId, orderId);
        console.log("📦 Cart clearing result:", result);
    } else {
        console.log("🛡️ Cart preserved - payment not confirmed");
    }

    // Parse shipping address
    const shippingAddress = JSON.parse(order.shippingAddress);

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
        />
    );
}
