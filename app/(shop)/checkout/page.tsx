import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getCartWithItems } from "@/actions/cart";
import { getEnabledPaymentMethods } from "@/actions/checkout";
import { db } from "@/lib/db";
import CheckoutClient from "@/components/checkout/CheckoutClient";

export default async function CheckoutPage() {
    // Check authentication
    const cookieStore = await cookies();
    const userId = cookieStore.get("userId")?.value;

    if (!userId) {
        redirect("/login?redirect=/checkout");
    }

    // Get cart
    const cart = await getCartWithItems();

    if (!cart || cart.items.length === 0) {
        redirect("/cart");
    }

    // Get enabled payment methods
    const paymentMethodsResult = await getEnabledPaymentMethods();
    const enabledPaymentMethods = paymentMethodsResult.data || [];

    if (enabledPaymentMethods.length === 0) {
        // No payment methods enabled - show error
        return (
            <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4">
                <div className="text-center max-w-md">
                    <div className="w-20 h-20 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
                        <svg
                            className="w-10 h-10 text-red-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                            />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-serif font-bold text-stone-900 mb-3">
                        Checkout Unavailable
                    </h1>
                    <p className="text-stone-600 mb-6">
                        No payment methods are currently available. Please contact support or try again later.
                    </p>
                    <a
                        href="/contact"
                        className="inline-block px-6 py-3 bg-stone-900 text-white rounded-lg hover:bg-stone-800 transition-colors"
                    >
                        Contact Support
                    </a>
                </div>
            </div>
        );
    }

    // Get user's saved addresses
    const addresses = await db.address.findMany({
        where: { userId },
        orderBy: { isDefault: "desc" },
    });

    // Calculate totals
    const subtotal = cart.items.reduce((sum, item) => {
        const price = item.variant
            ? Number(item.variant.price)
            : Number(item.product.basePrice);
        return sum + price * item.quantity;
    }, 0);

    // Complimentary insured worldwide shipping - zero hidden fees
    const shipping = 0;
    const total = subtotal + shipping;

    return (
        <CheckoutClient
            cartItems={cart.items.map((item) => ({
                id: item.id,
                productId: item.product.id,
                productName: item.product.name,
                image: item.product.images[0]?.url || "",
                size: item.variant?.size || null,
                color: item.variant?.color || null,
                quantity: item.quantity,
                price: item.variant
                    ? Number(item.variant.price)
                    : Number(item.product.basePrice),
            }))}
            savedAddresses={addresses.map((addr) => ({
                id: addr.id,
                type: addr.type,
                street: addr.street,
                city: addr.city,
                state: addr.state,
                zipCode: addr.zipCode,
                country: addr.country,
                phone: addr.phone,
                isDefault: addr.isDefault,
            }))}
            enabledPaymentMethods={enabledPaymentMethods.map((method) => ({
                provider: method.provider as "stripe" | "razorpay" | "cod",
                isTestMode: method.isTestMode,
            }))}
            subtotal={subtotal}
            shipping={shipping}
            total={total}
        />
    );
}
