import { redirect } from "next/navigation";
import Link from "next/link";
import { ShoppingBag, ArrowRight, Mail } from "lucide-react";
import { getCartWithItems } from "@/actions/cart";
import { cookies } from "next/headers";
import { getGlobalSettings } from "@/actions/global-settings";
import CartItem from "@/components/cart/CartItem";
import WholesaleQuoteButton from "@/components/cart/WholesaleQuoteButton";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export default async function CartPage() {
    // Check authentication
    const cookieStore = await cookies();
    const userId = cookieStore.get("userId")?.value;

    if (!userId) {
        redirect("/login?redirect=/cart");
    }

    // Fetch cart with items and global settings
    const cart = await getCartWithItems();
    const settings = await getGlobalSettings();
    const isPriceVisible = settings.isPriceVisible;

    // Calculate totals
    const subtotal = cart?.items.reduce((total, item) => {
        const price = item.variant
            ? Number(item.variant.price)
            : Number(item.product.basePrice);
        return total + price * item.quantity;
    }, 0) || 0;

    const shipping = subtotal > 5000 ? 0 : 200; // Free shipping over ₹5000
    const total = subtotal + shipping;

    // Empty cart state
    if (!cart || cart.items.length === 0) {
        return (
            <div className="min-h-screen bg-stone-50 pt-42 pb-16">
                <div className="container mx-auto px-4">
                    <div className="max-w-2xl mx-auto text-center">
                        {/* Empty Cart Icon */}
                        <div className="w-32 h-32 mx-auto mb-6 bg-stone-100 rounded-full flex items-center justify-center">
                            <ShoppingBag className="w-16 h-16 text-stone-400" />
                        </div>

                        {/* Heading */}
                        <h1 className="text-3xl font-serif text-stone-900 mb-3">
                            Your Cart is Empty
                        </h1>
                        <p className="text-stone-600 mb-8">
                            Looks like you haven&apos;t added anything to your cart yet.
                        </p>

                        {/* Continue Shopping Button */}
                        <Link href="/shop">
                            <Button
                                size="lg"
                                className="bg-stone-900 hover:bg-stone-800 text-white"
                            >
                                Continue Shopping
                                <ArrowRight className="ml-2 w-4 h-4" />
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-stone-50 pt-42 pb-16">
            <div className="container mx-auto px-4 lg:px-8">
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-serif text-stone-900 mb-2">
                        Shopping Cart
                    </h1>
                    <p className="text-stone-600">
                        {cart.items.length} {cart.items.length === 1 ? "item" : "items"} in your cart
                    </p>
                </div>

                {/* 2-Column Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Cart Items (2/3 width) */}
                    <div className="lg:col-span-2 space-y-4">
                        {cart.items.map((item) => (
                            <CartItem
                                key={item.id}
                                item={{
                                    id: item.id,
                                    quantity: item.quantity,
                                    product: {
                                        id: item.product.id,
                                        name: item.product.name,
                                        slug: item.product.slug,
                                        basePrice: Number(item.product.basePrice),
                                        images: item.product.images,
                                    },
                                    variant: item.variant
                                        ? {
                                            id: item.variant.id,
                                            size: item.variant.size,
                                            color: item.variant.color,
                                            price: Number(item.variant.price),
                                            stock: item.variant.stock,
                                        }
                                        : null,
                                }}
                                isPriceVisible={isPriceVisible}
                            />
                        ))}
                    </div>

                    {/* Right Column - Order Summary (1/3 width, sticky) */}
                    <div className="lg:col-span-1">
                        <div className="bg-white border border-stone-200 rounded-lg p-6 sticky top-24">
                            <h2 className="text-xl font-serif text-stone-900 mb-6">
                                Order Summary
                            </h2>

                            {isPriceVisible ? (
                                <>
                                    {/* Subtotal */}
                                    <div className="flex justify-between mb-3">
                                        <span className="text-stone-600">Subtotal</span>
                                        <span className="font-medium text-stone-900">
                                            ₹{subtotal.toLocaleString("en-IN")}
                                        </span>
                                    </div>

                                    {/* Shipping */}
                                    <div className="flex justify-between mb-3">
                                        <span className="text-stone-600">Shipping</span>
                                        <span className="font-medium text-stone-900">
                                            {shipping === 0 ? (
                                                <span className="text-green-600">Free</span>
                                            ) : (
                                                `₹${shipping.toLocaleString("en-IN")}`
                                            )}
                                        </span>
                                    </div>

                                    {/* Free Shipping Progress */}
                                    {shipping > 0 && (
                                        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-md">
                                            <p className="text-xs text-amber-800">
                                                Add ₹{(5000 - subtotal).toLocaleString("en-IN")} more for free shipping
                                            </p>
                                        </div>
                                    )}

                                    <Separator className="my-4" />

                                    {/* Total */}
                                    <div className="flex justify-between mb-6">
                                        <span className="text-lg font-semibold text-stone-900">Total</span>
                                        <span className="text-lg font-bold text-stone-900">
                                            ₹{total.toLocaleString("en-IN")}
                                        </span>
                                    </div>

                                    {/* Checkout Button */}
                                    <Link href="/checkout">
                                        <Button
                                            size="lg"
                                            className="w-full bg-stone-900 hover:bg-stone-800 text-white"
                                        >
                                            Proceed to Checkout
                                            <ArrowRight className="ml-2 w-4 h-4" />
                                        </Button>
                                    </Link>
                                </>
                            ) : (
                                <>
                                    {/* B2B Mode - Wholesale Quote Request */}
                                    <WholesaleQuoteButton
                                        cartItems={cart.items.map((item) => ({
                                            id: item.id,
                                            quantity: item.quantity,
                                            product: {
                                                id: item.product.id,
                                                name: item.product.name,
                                                basePrice: Number(item.product.basePrice),
                                                images: item.product.images,
                                            },
                                            variant: item.variant
                                                ? {
                                                    id: item.variant.id,
                                                    size: item.variant.size,
                                                    color: item.variant.color,
                                                    price: Number(item.variant.price),
                                                }
                                                : null,
                                        }))}
                                    />
                                </>
                            )}

                            {/* Continue Shopping Link */}
                            <Link
                                href="/shop"
                                className="block text-center mt-4 text-sm text-stone-600 hover:text-stone-900 transition-colors"
                            >
                                Continue Shopping
                            </Link>

                            {/* Security Badge */}
                            <div className="mt-6 pt-6 border-t border-stone-200">
                                <div className="flex items-center gap-2 text-xs text-stone-500">
                                    <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                                        />
                                    </svg>
                                    <span>Secure Checkout</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
